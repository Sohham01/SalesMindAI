import { useEffect, useMemo, useState } from "react";
import { Add as AddIcon, Search as SearchIcon, ViewList as ViewListIcon, ViewDay as ViewDayIcon } from "@mui/icons-material";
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
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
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

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (!settingsLoading && settings.default_task_view) {
            setView(settings.default_task_view);
        }
    }, [settingsLoading, settings.default_task_view]);

    const customerName = (id) => customers.find((customer) => customer.id === id)?.name || "Unknown customer";

    const visibleTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) ||
                (task.description || "").toLowerCase().includes(search.toLowerCase()) ||
                customerName(task.customer_id).toLowerCase().includes(search.toLowerCase());
            const matchesStatus = statusFilter === "All" ||
                (statusFilter === "Open" ? task.status !== "Completed" : task.status === "Completed");
            return matchesSearch && matchesStatus;
        });
    }, [tasks, search, statusFilter, customers]);

    const monthTasks = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        const map = {};
        for (let d = 1; d <= daysInMonth; d++) {
            map[d] = [];
        }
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
        await api.put(`/tasks/${task.id}`, { ...task, status: task.status === "Completed" ? "Pending" : "Completed" });
        load();
    };

    const confirmDelete = () => {
        if (!deleteDialog.id) return;
        api.delete(`/tasks/${deleteDialog.id}`)
            .then(() => {
                addToast("Task deleted successfully.", { severity: "success" });
                load();
            })
            .catch(() => {
                setError("Failed to delete task.");
                addToast("Failed to delete task.", { severity: "error" });
            });
        setDeleteDialog({ open: false, id: null });
    };

    const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const renderListView = () => (
        <TableContainer component={Paper}>
            <Table><TableHead><TableRow><TableCell>Task</TableCell><TableCell>Customer</TableCell><TableCell>Due date</TableCell><TableCell>Type</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead>
                <TableBody>
                    {visibleTasks.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 5, color: "text.secondary" }}>No tasks to show.</TableCell></TableRow>}
                    {visibleTasks.map((task) => <TableRow key={task.id} hover>
                        <TableCell>
                            <Typography fontWeight={600} sx={{ textDecoration: task.status === "Completed" ? "line-through" : "none" }}>{task.title}</Typography>
                            <Typography variant="body2" color="text.secondary">{task.description}</Typography>
                        </TableCell>
                        <TableCell>{customerName(task.customer_id)}</TableCell>
                        <TableCell>
                            <Typography sx={{ color: isOverdue(task.due_date, task.status) ? "error.main" : "inherit", fontWeight: isOverdue(task.due_date, task.status) ? 600 : 400 }}>
                                {formatDate(task.due_date)}
                            </Typography>
                        </TableCell>
                        <TableCell><Chip size="small" label={task.task_type} variant="outlined" /></TableCell>
                        <TableCell><Chip size="small" label={task.status} color={task.status === "Completed" ? "success" : isOverdue(task.due_date, task.status) ? "error" : "default"} /></TableCell>
                        <TableCell><Stack direction="row"><IconButton aria-label="Complete task" color={task.status === "Completed" ? "success" : "default"} onClick={() => toggleTask(task)}><CheckCircleIcon /></IconButton><IconButton aria-label="Delete task" onClick={() => setDeleteDialog({ open: true, id: task.id })}><DeleteIcon /></IconButton></Stack></TableCell>
                    </TableRow>)}
                </TableBody>
            </Table>
        </TableContainer>
    );

    const renderMonthView = () => {
        const blanks = Array.from({ length: monthTasks.firstDay }, () => <Box key={`blank-${Math.random()}`} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, minHeight: 100, bgcolor: "action.hover" }} />);
        const days = Array.from({ length: monthTasks.daysInMonth }, (_, i) => i + 1).map((day) => {
            const dayTasks = monthTasks.map[day] || [];
            return (
                <Box key={day} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, minHeight: 100, p: 1, bgcolor: "background.paper", "&:hover": { bgcolor: "action.hover" } }}>
                    <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>{day}</Typography>
                    <Stack spacing={0.5}>
                        {dayTasks.map((task) => (
                            <Box key={task.id} sx={{ p: 0.5, borderRadius: 1, bgcolor: isOverdue(task.due_date, task.status) ? "error.light" : task.status === "Completed" ? "success.light" : "primary.light", cursor: "pointer" }} onClick={() => toggleTask(task)} title={task.title}>
                                <Typography variant="caption" sx={{ color: isOverdue(task.due_date, task.status) ? "error.dark" : "primary.dark", fontWeight: 600, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</Typography>
                            </Box>
                        ))}
                    </Stack>
                </Box>
            );
        });
        return (
            <Paper sx={{ p: 2 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
                    {weekDays.map((day) => <Box key={day}><Typography align="center" variant="caption" fontWeight={700}>{day}</Typography></Box>)}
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
                        <Box><Typography variant="h4" fontWeight={700}>Tasks</Typography><Typography color="text.secondary">Plan every important sales follow-up.</Typography></Box>
                        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>Create task</Button>
                    </Stack>
                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                            <Chip label="All" clickable color={statusFilter === "All" ? "primary" : "default"} onClick={() => setStatusFilter("All")} />
                            <Chip label="Open" clickable color={statusFilter === "Open" ? "primary" : "default"} onClick={() => setStatusFilter("Open")} />
                            <Chip label="Completed" clickable color={statusFilter === "Completed" ? "primary" : "default"} onClick={() => setStatusFilter("Completed")} />
                        </Stack>
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                            <TextField size="small" placeholder="Search tasks..." value={search} onChange={(event) => setSearch(event.target.value)} InputProps={{ startAdornment: <SearchIcon fontSize="small" /> }} sx={{ minWidth: 200 }} />
                            <IconButton color={view === "list" ? "primary" : "default"} onClick={() => setView("list")} aria-label="List view"><ViewListIcon /></IconButton>
                            <IconButton color={view === "month" ? "primary" : "default"} onClick={() => setView("month")} aria-label="Month view"><ViewDayIcon /></IconButton>
                        </Stack>
                    </Stack>
                    {view === "list" ? renderListView() : (
                        <Box>
                            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                                <IconButton onClick={prevMonth}><Typography variant="h6">&lt;</Typography></IconButton>
                                <Typography variant="h6" fontWeight={700}>{currentMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</Typography>
                                <IconButton onClick={nextMonth}><Typography variant="h6">&gt;</Typography></IconButton>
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
                    <DialogContentText>
                        Are you sure you want to delete this task? This action cannot be undone.
                    </DialogContentText>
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
