import { useEffect, useMemo, useState } from "react";
import { Add as AddIcon } from "@mui/icons-material";
import {
    Box,
    Button,
    Chip,
    Container,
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
import api from "../services/api";

const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [filter, setFilter] = useState("Open");
    const [dialogOpen, setDialogOpen] = useState(false);

    const load = async () => {
        const [taskResponse, customerResponse] = await Promise.all([api.get("/tasks/"), api.get("/customers/")]);
        setTasks(taskResponse.data);
        setCustomers(customerResponse.data);
    };

    useEffect(() => {
        Promise.all([api.get("/tasks/"), api.get("/customers/")]).then(([taskResponse, customerResponse]) => {
            setTasks(taskResponse.data);
            setCustomers(customerResponse.data);
        });
    }, []);

    const customerName = (id) => customers.find((customer) => customer.id === id)?.name || "Unknown customer";
    const visibleTasks = useMemo(() => tasks.filter((task) => filter === "All" || (filter === "Open" ? task.status !== "Completed" : task.status === "Completed")), [tasks, filter]);

    const createTask = async (task) => {
        await api.post("/tasks/", task);
        setDialogOpen(false);
        load();
    };

    const toggleTask = async (task) => {
        await api.put(`/tasks/${task.id}`, { ...task, status: task.status === "Completed" ? "Pending" : "Completed" });
        load();
    };

    const deleteTask = async (id) => {
        if (!window.confirm("Delete this task?")) return;
        await api.delete(`/tasks/${id}`);
        load();
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar />
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} sx={{ mb: 3 }}>
                        <Box><Typography variant="h4" fontWeight={700}>Tasks</Typography><Typography color="text.secondary">Plan every important sales follow-up.</Typography></Box>
                        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>Create task</Button>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">{visibleTasks.length} task{visibleTasks.length === 1 ? "" : "s"}</Typography>
                        <TextField select size="small" label="Show" value={filter} onChange={(event) => setFilter(event.target.value)} sx={{ minWidth: 130 }}>
                            {["Open", "Completed", "All"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                        </TextField>
                    </Stack>
                    <TableContainer component={Paper}>
                        <Table><TableHead><TableRow><TableCell>Task</TableCell><TableCell>Customer</TableCell><TableCell>Due date</TableCell><TableCell>Type</TableCell><TableCell>Status</TableCell><TableCell /></TableRow></TableHead>
                            <TableBody>
                                {visibleTasks.length === 0 && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 5, color: "text.secondary" }}>No tasks to show.</TableCell></TableRow>}
                                {visibleTasks.map((task) => <TableRow key={task.id} hover><TableCell><Typography fontWeight={600} sx={{ textDecoration: task.status === "Completed" ? "line-through" : "none" }}>{task.title}</Typography><Typography variant="body2" color="text.secondary">{task.description}</Typography></TableCell><TableCell>{customerName(task.customer_id)}</TableCell><TableCell>{formatDate(task.due_date)}</TableCell><TableCell>{task.task_type}</TableCell><TableCell><Chip size="small" label={task.status} color={task.status === "Completed" ? "success" : "default"} /></TableCell><TableCell><Stack direction="row"><IconButton aria-label="Complete task" color={task.status === "Completed" ? "success" : "default"} onClick={() => toggleTask(task)}><CheckCircleIcon /></IconButton><IconButton aria-label="Delete task" onClick={() => deleteTask(task.id)}><DeleteIcon /></IconButton></Stack></TableCell></TableRow>)}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Container>
            </Box>
            <TaskDialog open={dialogOpen} customers={customers} onClose={() => setDialogOpen(false)} onSubmit={createTask} />
        </Box>
    );
}

export default TasksPage;
