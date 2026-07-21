import { useState, useEffect, useMemo } from "react";
import {
    Box,
    Button,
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
    Fade,
    useTheme,
    alpha,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import AssignmentIcon from "@mui/icons-material/Assignment";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import api from "../services/api";

function SearchModal({ open, onClose }) {
    const theme = useTheme();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState({ customers: [], tasks: [] });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("all");

    useEffect(() => {
        if (open) {
            setQuery("");
            setResults({ customers: [], tasks: [] });
            setActiveTab("all");
        }
    }, [open]);

    useEffect(() => {
        if (!query.trim()) {
            setResults({ customers: [], tasks: [] });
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
                const filteredCustomers = customersRes.data.filter((c) =>
                    [c.name, c.email, c.company, c.city].filter(Boolean).some((v) => v.toLowerCase().includes(q))
                );
                const filteredTasks = tasksRes.data.filter((t) =>
                    [t.title, t.description, t.task_type, t.status].filter(Boolean).some((v) => v.toLowerCase().includes(q))
                );
                setResults({
                    customers: filteredCustomers,
                    tasks: filteredTasks,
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
                },
            }}
        >
            <DialogContent sx={{ p: 0 }}>
                <Box sx={{ p: 2, pb: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <TextField
                        autoFocus
                        fullWidth
                        placeholder="Search customers, tasks..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: query && (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        onClick={() => setQuery("")}
                                        sx={{ color: "text.secondary" }}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                "& fieldset": {
                                    border: "none",
                                },
                                "&:hover fieldset": {
                                    border: "none",
                                },
                                "&.Mui-focused fieldset": {
                                    border: "none",
                                },
                            },
                        }}
                    />
                    {query && (
                        <Box sx={{ display: "flex", gap: 1, mt: 1.5 }}>
                            <Chip
                                label={`All (${totalResults})`}
                                size="small"
                                variant={activeTab === "all" ? "filled" : "outlined"}
                                color={activeTab === "all" ? "primary" : "default"}
                                onClick={() => setActiveTab("all")}
                                sx={{ fontWeight: 600 }}
                            />
                            <Chip
                                label={`Customers (${results.customers.length})`}
                                size="small"
                                variant={activeTab === "customers" ? "filled" : "outlined"}
                                color={activeTab === "customers" ? "primary" : "default"}
                                onClick={() => setActiveTab("customers")}
                                sx={{ fontWeight: 600 }}
                            />
                            <Chip
                                label={`Tasks (${results.tasks.length})`}
                                size="small"
                                variant={activeTab === "tasks" ? "filled" : "outlined"}
                                color={activeTab === "tasks" ? "primary" : "default"}
                                onClick={() => setActiveTab("tasks")}
                                sx={{ fontWeight: 600 }}
                            />
                        </Box>
                    )}
                </Box>

                <Box sx={{ maxHeight: 400, overflow: "auto" }}>
                    {!query && (
                        <Box sx={{ py: 8, textAlign: "center", color: "text.secondary" }}>
                            <SearchIcon sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                            <Typography variant="body1" fontWeight={500}>
                                Start typing to search
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                                Search across customers and tasks
                            </Typography>
                        </Box>
                    )}

                    {query && !loading && totalResults === 0 && (
                        <Box sx={{ py: 8, textAlign: "center", color: "text.secondary" }}>
                            <Typography variant="body1" fontWeight={500}>
                                No results found
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                                Try adjusting your search terms
                            </Typography>
                        </Box>
                    )}

                    {query && loading && (
                        <Box sx={{ py: 8, textAlign: "center" }}>
                            <CircularProgress size={40} sx={{ color: "primary.main" }} />
                        </Box>
                    )}

                    {(activeTab === "all" || activeTab === "customers") && results.customers.length > 0 && (
                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ px: 2, pt: 2, pb: 1, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}
                            >
                                Customers
                            </Typography>
                            <List dense disablePadding>
                                {results.customers.slice(0, 5).map((customer) => (
                                    <ListItem key={customer.id} disablePadding>
                                        <ListItemButton onClick={() => handleNavigate(`/customers`)}>
                                            <ListItemIcon sx={{ minWidth: 40 }}>
                                                <PersonIcon color="primary" />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography fontWeight={600} variant="body2">
                                                        {customer.name}
                                                    </Typography>
                                                }
                                                secondary={
                                                    <Typography variant="caption" color="text.secondary">
                                                        {customer.company || customer.email}
                                                    </Typography>
                                                }
                                            />
                                            <Chip 
                                                label={customer.lead_status || "New"} 
                                                size="small" 
                                                color="primary" 
                                                variant="outlined"
                                                sx={{ mr: 1, height: 24 }}
                                            />
                                            <OpenInNewIcon sx={{ fontSize: 16, color: "text.disabled" }} />
                                        </ListItemButton>
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    )}

                    {(activeTab === "all" || activeTab === "tasks") && results.tasks.length > 0 && (
                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ px: 2, pt: 2, pb: 1, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}
                            >
                                Tasks
                            </Typography>
                            <List dense disablePadding>
                                {results.tasks.slice(0, 5).map((task) => (
                                    <ListItem key={task.id} disablePadding>
                                        <ListItemButton onClick={() => handleNavigate(`/tasks`)}>
                                            <ListItemIcon sx={{ minWidth: 40 }}>
                                                <AssignmentIcon color="secondary" />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography fontWeight={600} variant="body2">
                                                        {task.title}
                                                    </Typography>
                                                }
                                                secondary={
                                                    <Typography variant="caption" color="text.secondary">
                                                        {task.task_type} · {task.status}
                                                    </Typography>
                                                }
                                            />
                                            <Chip 
                                                label={task.status} 
                                                size="small"
                                                color={task.status === "Completed" ? "success" : "default"}
                                                variant="outlined"
                                                sx={{ mr: 1, height: 24 }}
                                            />
                                            <OpenInNewIcon sx={{ fontSize: 16, color: "text.disabled" }} />
                                        </ListItemButton>
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    )}
                </Box>
            </DialogContent>
        </Dialog>
    );
}

export default SearchModal;
