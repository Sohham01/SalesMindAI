import { useEffect, useMemo, useState } from "react";
import { Add as AddIcon, Search as SearchIcon, ViewList as ViewListIcon, ViewDay as ViewDayIcon, ChevronLeft, ChevronRight } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    MenuItem,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    Tooltip,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import TaskDialog from "../components/TaskDialog";
import SearchModal from "../components/SearchModal";
import api from "../services/api";
import { useSettings } from "../contexts/SettingsContext";
import { useToast } from "../contexts/ToastContext";
import { useDebounce } from "../hooks/useDebounce";

const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

const isOverdue = (dueDate, status) => status !== "Completed" && dueDate && new Date(dueDate) < new Date();

function TasksPage() {
    const { addToast } = useToast();
    const { settings, loading: settingsLoading } = useSettings();
    const [tasks, setTasks] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 300);
    const [statusFilter, setStatusFilter] = useState("All");
    const [view, setView] = useState("list");
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
    const [searchOpen, setSearchOpen] = useState(false);

    const load = async () => {
        try {
            setLoading(true);
            setError("");
            const [taskResponse, customerResponse] = await Promise.all([api.get("/tasks/"), api.get("/customers/")]);
            setTasks(taskResponse.data);
            setCustomers(customerResponse.data);
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to load tasks.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    useEffect(() => {
        if (!settingsLoading && settings.default_task_view) {
            setView(settings.default_task_view);
        }
    }, [settingsLoading, settings.default_task_view]);

    const customerName = (id) => customers.find((customer) => customer.id === id)?.name || "Unknown";

    const visibleTasks = useMemo(() => {
        const term = debouncedSearch.toLowerCase();
        return tasks.filter((task) => {
            const matchesSearch = task.title.toLowerCase().includes(term) ||
                (task.description || "").toLowerCase().includes(term) ||
                customerName(task.customer_id).toLowerCase().includes(term);
            const matchesStatus = statusFilter === "All" ||
                (statusFilter === "Open" ? task.status !== "Completed" : task.status === "Completed");
            return matchesSearch && matchesStatus;
        });
    }, [tasks, debouncedSearch, statusFilter, customers]);

    const taskStats = useMemo(() => {
        const open = tasks.filter((t) => t.status !== "Completed").length;
        const completed = tasks.filter((t) => t.status === "Completed").length;
        const overdue = tasks.filter((t) => isOverdue(t.due_date, t.status)).length;
        return { open, completed, overdue };
    }, [tasks]);

    const monthTasks = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        const map = {};
        for (let d = 1; d <= daysInMonth; d++) map[d] = [];
        visibleTasks.forEach((task) => {
            if (task.due_date) {
                const d = new Date(task.due_date);
                if (d.getFullYear() === year && d.getMonth() === month) {
                    map[d.getDate()]?.push(task);
                }
            }
        });
        return { daysInMonth, firstDay, map };
    }, [visibleTasks, currentMonth]);

    const createTask = async (task) => {
        await api.post("/tasks/", task);
        setDialogOpen(false);
        addToast("Task created successfully.", { severity: "success" });
        load();
    };

    const toggleTask = async (task) => {
        try {
            const newStatus = task.status === "Completed" ? "Pending" : "Completed";
            await api.put(`/tasks/${task.id}`, { ...task, status: newStatus });
            addToast(`Task marked as ${newStatus === "Completed" ? "completed" : "open"}.`, { severity: "success" });
            load();
        } catch {
            addToast("Failed to update task.", { severity: "error" });
        }
    };

    const confirmDelete = () => {
        if (!deleteDialog.id) return;
        api.delete(`/tasks/${deleteDialog.id}`)
            .then(() => { addToast("Task deleted.", { severity: "success" }); load(); })
            .catch(() => { addToast("Failed to delete task.", { severity: "error" }); });
        setDeleteDialog({ open: false, id: null });
    };

    const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    const today = new Date();

    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const renderListView = () => (
        <TableContainer component={Paper} elevation={0} sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
            <Table>
                <TableHead>
                    <TableRow sx={{ bgcolor: "action.hover" }}>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Task</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: { xs: "none", md: "table-cell" } }}>Customer</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: { xs: "none", sm: "table-cell" } }}>Due date</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Type</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Priority</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Status</TableCell>
                        <TableCell />
                    </TableRow>
                </TableHead>
                <TableBody>
                    {visibleTasks.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                <Typography color="text.secondary" sx={{ mb: 0.5 }}>No tasks to show</Typography>
                                <Typography variant="body2" color="text.disabled">Create a task to start tracking your follow-ups.</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                    {visibleTasks.map((task) => {
                        const overdue = isOverdue(task.due_date, task.status);
                        return (
                            <TableRow
                                key={task.id}
                                hover
                                sx={{
                                    "&:hover": { bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.02)" },
                                }}
                            >
                                <TableCell>
                                    <Stack spacing={0.25}>
                                        <Typography
                                            fontWeight={600}
                                            sx={{
                                                textDecoration: task.status === "Completed" ? "line-through" : "none",
                                                color: task.status === "Completed" ? "text.secondary" : "text.primary",
                                            }}
                                        >
                                            {task.title}
                                        </Typography>
                                        {task.description && (
                                            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                {task.description}
                                            </Typography>
                                        )}
                                    </Stack>
                                </TableCell>
                                <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                                    <Typography variant="body2">{customerName(task.customer_id)}</Typography>
                                </TableCell>
                                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            color: overdue ? "error.main" : "text.primary",
                                            fontWeight: overdue ? 600 : 400,
                                        }}
                                    >
                                        {formatDate(task.due_date)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip size="small" label={task.task_type} variant="outlined" sx={{ fontWeight: 500, fontSize: "0.75rem", height: 24 }} />
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        size="small"
                                        label={task.priority || "Medium"}
                                        color={task.priority === "High" ? "error" : task.priority === "Low" ? "info" : "default"}
                                        variant={task.priority === "High" ? "filled" : "outlined"}
                                        sx={{ fontWeight: 600, fontSize: "0.75rem", height: 24 }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        size="small"
                                        label={task.status}
                                        color={task.status === "Completed" ? "success" : overdue ? "error" : "default"}
                                        sx={{ fontWeight: 600, fontSize: "0.75rem", height: 24 }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={0}>
                                        <Tooltip title={task.status === "Completed" ? "Mark as open" : "Mark as complete"} arrow>
                                            <IconButton size="small" color={task.status === "Completed" ? "success" : "default"} onClick={() => toggleTask(task)}>
                                                <CheckCircleIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete" arrow>
                                            <IconButton size="small" onClick={() => setDeleteDialog({ open: true, id: task.id })} sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );

    const renderMonthView = () => {
        const blanks = Array.from({ length: monthTasks.firstDay }, (_, i) => (
            <Box key={`blank-${i}`} sx={{ minHeight: 100, bgcolor: "action.hover", borderRadius: 1.5, opacity: 0.4 }} />
        ));
        const days = Array.from({ length: monthTasks.daysInMonth }, (_, i) => i + 1).map((day) => {
            const dayTasks = monthTasks.map[day] || [];
            const isToday = today.getDate() === day && today.getMonth() === currentMonth.getMonth() && today.getFullYear() === currentMonth.getFullYear();
            return (
                <Box
                    key={day}
                    sx={{
                        minHeight: 100,
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: isToday ? "primary.lighter" : "background.paper",
                        border: (theme) => `1px solid ${isToday ? theme.palette.primary.main : theme.palette.divider}`,
                        transition: "all 0.15s ease",
                        "&:hover": { bgcolor: isToday ? "primary.lighter" : "action.hover" },
                    }}
                >
                    <Typography
                        variant="body2"
                        fontWeight={isToday ? 700 : 600}
                        color={isToday ? "primary.main" : "text.primary"}
                        sx={{ mb: 0.5, fontSize: "0.85rem" }}
                    >
                        {day}
                    </Typography>
                    <Stack spacing={0.5}>
                        {dayTasks.slice(0, 3).map((task) => {
                            const overdue = isOverdue(task.due_date, task.status);
                            return (
                                <Tooltip key={task.id} title={task.title} arrow placement="top">
                                    <Box
                                        sx={{
                                            p: 0.5,
                                            px: 0.75,
                                            borderRadius: 1,
                                            bgcolor: overdue ? "error.light" : task.status === "Completed" ? "success.light" : "primary.light",
                                            cursor: "pointer",
                                            transition: "all 0.15s ease",
                                            "&:hover": { transform: "scale(1.02)" },
                                        }}
                                        onClick={() => toggleTask(task)}
                                    >
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: overdue ? "error.dark" : task.status === "Completed" ? "success.dark" : "primary.dark",
                                                fontWeight: 600,
                                                display: "block",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                                fontSize: "0.7rem",
                                            }}
                                        >
                                            {task.title}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            );
                        })}
                        {dayTasks.length > 3 && (
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>
                                +{dayTasks.length - 3} more
                            </Typography>
                        )}
                    </Stack>
                </Box>
            );
        });
        return (
            <Paper elevation={0} sx={{ p: 2, border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
                    {weekDays.map((day) => (
                        <Typography key={day} align="center" variant="caption" fontWeight={700} color="text.secondary" sx={{ py: 0.5, textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: 0.5 }}>
                            {day}
                        </Typography>
                    ))}
                    {blanks}
                    {days}
                </Box>
            </Paper>
        );
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar onSearchClick={() => setSearchOpen(true)} />
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>{error}</Alert>}
                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} sx={{ mb: 3 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>Tasks</Typography>
                            <Typography variant="body2" color="text.secondary">Plan every important sales follow-up.</Typography>
                        </Box>
                        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}>
                            Create task
                        </Button>
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                            {["All", "Open", "Completed"].map((filter) => (
                                <Chip
                                    key={filter}
                                    label={filter}
                                    clickable
                                    color={statusFilter === filter ? "primary" : "default"}
                                    onClick={() => setStatusFilter(filter)}
                                    sx={{ fontWeight: 600 }}
                                />
                            ))}
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <TextField
                                size="small"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                slotProps={{ input: { startAdornment: <SearchIcon fontSize="small" sx={{ mr: 0.5, color: "text.disabled" }} /> } }}
                                sx={{ minWidth: 200, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                            />
                            <Tooltip title="List view" arrow>
                                <IconButton color={view === "list" ? "primary" : "default"} onClick={() => setView("list")} sx={{ border: (theme) => `1px solid ${view === "list" ? theme.palette.primary.main : theme.palette.divider}`, borderRadius: 2 }}>
                                    <ViewListIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Calendar view" arrow>
                                <IconButton color={view === "month" ? "primary" : "default"} onClick={() => setView("month")} sx={{ border: (theme) => `1px solid ${view === "month" ? theme.palette.primary.main : theme.palette.divider}`, borderRadius: 2 }}>
                                    <ViewDayIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Stack>

                    {view === "list" ? (
                        loading ? (
                            <Stack spacing={1}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2 }} />
                                ))}
                            </Stack>
                        ) : renderListView()
                    ) : (
                        <Box>
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                                <IconButton onClick={prevMonth} size="small" sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                                    <ChevronLeft fontSize="small" />
                                </IconButton>
                                <Typography variant="h6" fontWeight={700} sx={{ minWidth: 180, textAlign: "center" }}>
                                    {currentMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                                </Typography>
                                <IconButton onClick={nextMonth} size="small" sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                                    <ChevronRight fontSize="small" />
                                </IconButton>
                                <Button
                                    size="small"
                                    variant="text"
                                    onClick={() => setCurrentMonth(new Date())}
                                    sx={{ ml: 1, textTransform: "none", fontWeight: 600 }}
                                >
                                    Today
                                </Button>
                            </Stack>
                            {renderMonthView()}
                        </Box>
                    )}
                </Container>
            </Box>
            <TaskDialog open={dialogOpen} customers={customers} onClose={() => setDialogOpen(false)} onSubmit={createTask} />
            <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
                <DialogTitle>Delete task</DialogTitle>
                <DialogContent>
                    <DialogContentText>Are you sure you want to delete this task? This action cannot be undone.</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
            </Dialog>
            <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Box>
    );
}

export default TasksPage;
