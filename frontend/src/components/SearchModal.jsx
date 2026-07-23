import { useState, useEffect, useRef } from "react";
import {
    Box,
    Dialog,
    DialogContent,
    IconButton,
    InputAdornment,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    TextField,
    Typography,
    Chip,
    CircularProgress,
    Stack,
    Fade,
    Divider,
    useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import AssignmentIcon from "@mui/icons-material/Assignment";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import EnterArrowIcon from "@mui/icons-material/KeyboardReturn";
import api from "../services/api";

function SearchModal({ open, onClose }) {
    const theme = useTheme();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState({ customers: [], tasks: [] });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("all");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);

    useEffect(() => {
        if (open) {
            setQuery("");
            setResults({ customers: [], tasks: [] });
            setActiveTab("all");
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [open]);

    useEffect(() => {
        if (!query.trim()) {
            setResults({ customers: [], tasks: [] });
            setSelectedIndex(0);
            return;
        }
        const timeoutId = setTimeout(async () => {
            setLoading(true);
            try {
                const [customersRes, tasksRes] = await Promise.all([
                    api.get("/customers/"),
                    api.get("/tasks/"),
                ]);
                const q = query.toLowerCase();
                setResults({
                    customers: customersRes.data.filter((c) =>
                        [c.name, c.email, c.company, c.city].filter(Boolean).some((v) => v.toLowerCase().includes(q))
                    ),
                    tasks: tasksRes.data.filter((t) =>
                        [t.title, t.description, t.task_type, t.status].filter(Boolean).some((v) => v.toLowerCase().includes(q))
                    ),
                });
            } catch (err) {
                console.error("Search failed:", err);
            } finally {
                setLoading(false);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [query]);

    const totalResults = results.customers.length + results.tasks.length;
    const allItems = [
        ...results.customers.slice(0, activeTab === "all" ? 5 : 10).map((c) => ({ type: "customer", data: c })),
        ...results.tasks.slice(0, activeTab === "all" ? 5 : 10).map((t) => ({ type: "task", data: t })),
    ];

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((prev) => Math.min(prev + 1, allItems.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === "Enter" && allItems[selectedIndex]) {
            e.preventDefault();
            onClose();
            window.location.href = allItems[selectedIndex].type === "customer" ? "/customers" : "/tasks";
        }
    };

    useEffect(() => {
        setSelectedIndex(0);
    }, [query, activeTab]);

    const handleNavigate = (path) => {
        onClose();
        window.location.href = path;
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    mt: { xs: 2, sm: 4 },
                    maxHeight: { xs: "calc(100vh - 32px)", sm: 600 },
                    overflow: "hidden",
                },
            }}
        >
            <DialogContent sx={{ p: 0 }}>
                <Box sx={{ p: 2, pb: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <TextField
                        inputRef={inputRef}
                        autoFocus
                        fullWidth
                        placeholder="Search customers, tasks..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: query && (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => setQuery("")} sx={{ color: "text.secondary" }}>
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                "& fieldset": { border: "none" },
                                "&:hover fieldset": { border: "none" },
                                "&.Mui-focused fieldset": { border: "none" },
                            },
                        }}
                    />
                    {query && (
                        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                            {[
                                { value: "all", label: `All (${totalResults})` },
                                { value: "customers", label: `Customers (${results.customers.length})` },
                                { value: "tasks", label: `Tasks (${results.tasks.length})` },
                            ].map((tab) => (
                                <Chip
                                    key={tab.value}
                                    label={tab.label}
                                    size="small"
                                    variant={activeTab === tab.value ? "filled" : "outlined"}
                                    color={activeTab === tab.value ? "primary" : "default"}
                                    onClick={() => setActiveTab(tab.value)}
                                    sx={{ fontWeight: 600 }}
                                />
                            ))}
                        </Stack>
                    )}
                </Box>

                <Box sx={{ maxHeight: 420, overflow: "auto" }} ref={listRef}>
                    {!query && (
                        <Box sx={{ py: 8, textAlign: "center", color: "text.secondary" }}>
                            <SearchIcon sx={{ fontSize: 48, mb: 2, opacity: 0.2 }} />
                            <Typography variant="body1" fontWeight={500}>Start typing to search</Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>Search across customers and tasks</Typography>
                        </Box>
                    )}

                    {query && !loading && totalResults === 0 && (
                        <Box sx={{ py: 8, textAlign: "center", color: "text.secondary" }}>
                            <Typography variant="body1" fontWeight={500}>No results found</Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>Try adjusting your search terms</Typography>
                        </Box>
                    )}

                    {query && loading && (
                        <Box sx={{ py: 8, textAlign: "center" }}>
                            <CircularProgress size={40} />
                        </Box>
                    )}

                    {(activeTab === "all" || activeTab === "customers") && results.customers.length > 0 && (
                        <Box>
                            <Typography variant="caption" color="text.secondary" sx={{ px: 2.5, pt: 2, pb: 1, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, display: "block" }}>
                                Customers
                            </Typography>
                            <List dense disablePadding>
                                {results.customers.slice(0, activeTab === "all" ? 5 : 10).map((customer, idx) => {
                                    const globalIdx = idx;
                                    const isSelected = activeTab === "all" ? selectedIndex === globalIdx : selectedIndex === globalIdx;
                                    return (
                                        <ListItem key={customer.id} disablePadding>
                                            <ListItemButton
                                                selected={isSelected}
                                                onClick={() => handleNavigate("/customers")}
                                                sx={{
                                                    py: 1.25,
                                                    px: 2.5,
                                                    "&.Mui-selected": { bgcolor: "action.hover" },
                                                }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 40 }}>
                                                    <PersonIcon color="primary" fontSize="small" />
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography fontWeight={600} variant="body2">{customer.name}</Typography>}
                                                    secondary={<Typography variant="caption" color="text.secondary">{customer.company || customer.email}</Typography>}
                                                />
                                                <Chip
                                                    label={customer.lead_status || "New"}
                                                    size="small"
                                                    color="primary"
                                                    variant="outlined"
                                                    sx={{ mr: 1, height: 24, fontSize: "0.7rem" }}
                                                />
                                                <OpenInNewIcon sx={{ fontSize: 14, color: "text.disabled" }} />
                                            </ListItemButton>
                                        </ListItem>
                                    );
                                })}
                            </List>
                        </Box>
                    )}

                    {(activeTab === "all" || activeTab === "tasks") && results.tasks.length > 0 && (
                        <Box>
                            {(activeTab === "all" && results.customers.length > 0) && <Divider />}
                            <Typography variant="caption" color="text.secondary" sx={{ px: 2.5, pt: 2, pb: 1, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, display: "block" }}>
                                Tasks
                            </Typography>
                            <List dense disablePadding>
                                {results.tasks.slice(0, activeTab === "all" ? 5 : 10).map((task, idx) => {
                                    const globalIdx = results.customers.length + idx;
                                    const isSelected = selectedIndex === globalIdx;
                                    return (
                                        <ListItem key={task.id} disablePadding>
                                            <ListItemButton
                                                selected={isSelected}
                                                onClick={() => handleNavigate("/tasks")}
                                                sx={{
                                                    py: 1.25,
                                                    px: 2.5,
                                                    "&.Mui-selected": { bgcolor: "action.hover" },
                                                }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 40 }}>
                                                    <AssignmentIcon color="secondary" fontSize="small" />
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography fontWeight={600} variant="body2">{task.title}</Typography>}
                                                    secondary={<Typography variant="caption" color="text.secondary">{task.task_type} · {task.status}</Typography>}
                                                />
                                                <Chip
                                                    label={task.status}
                                                    size="small"
                                                    color={task.status === "Completed" ? "success" : "default"}
                                                    variant="outlined"
                                                    sx={{ mr: 1, height: 24, fontSize: "0.7rem" }}
                                                />
                                                <OpenInNewIcon sx={{ fontSize: 14, color: "text.disabled" }} />
                                            </ListItemButton>
                                        </ListItem>
                                    );
                                })}
                            </List>
                        </Box>
                    )}

                    {query && !loading && totalResults > 0 && (
                        <Box sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${theme.palette.divider}`, display: "flex", gap: 2, alignItems: "center" }}>
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: "text.disabled" }}>
                                <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                                <ArrowDownwardIcon sx={{ fontSize: 14 }} />
                                <Typography variant="caption">to navigate</Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: "text.disabled" }}>
                                <EnterArrowIcon sx={{ fontSize: 14 }} />
                                <Typography variant="caption">to select</Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: "text.disabled" }}>
                                <Typography variant="caption">Esc to close</Typography>
                            </Stack>
                        </Box>
                    )}
                </Box>
            </DialogContent>
        </Dialog>
    );
}

export default SearchModal;
