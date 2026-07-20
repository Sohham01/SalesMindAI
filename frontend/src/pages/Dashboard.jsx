import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowForward as ArrowForwardIcon,
    Assignment as AssignmentIcon,
    Notifications as NotificationsIcon,
    Paid as PaidIcon,
    People as PeopleIcon,
    TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    Stack,
    Typography,
} from "@mui/material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AIWorkspace from "../components/AIWorkspace";
import api from "../services/api";

const stageOrder = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];
const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f"];

const money = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
const dateTime = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

function MetricCard({ label, value, detail, icon, color = "primary.main" }) {
    return (
        <Card sx={{ height: "100%" }}>
            <CardContent>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                    <Box>
                        <Typography variant="body2" color="text.secondary">{label}</Typography>
                        <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>{value}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{detail}</Typography>
                    </Box>
                    <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: "action.hover", color }}>{icon}</Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

function Dashboard() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            Promise.all([api.get("/customers/"), api.get("/tasks/"), api.get("/activity-logs/?limit=8")])
                .then(([customerResponse, taskResponse, activityResponse]) => {
                    setCustomers(customerResponse.data);
                    setTasks(taskResponse.data);
                    setActivities(activityResponse.data);
                })
                .catch((error) => console.error("Unable to load dashboard data", error));
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const analytics = useMemo(() => {
        const pipelineValue = customers.filter((customer) => customer.lead_status !== "Lost").reduce((total, customer) => total + Number(customer.revenue || 0), 0);
        const openTasks = tasks.filter((task) => task.status !== "Completed");
        const now = new Date();
        const monthKeys = Array.from({ length: 6 }, (_, index) => {
            const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
            return { key: `${date.getFullYear()}-${date.getMonth()}`, label: date.toLocaleDateString(undefined, { month: "short" }) };
        });
        const monthlyRevenue = monthKeys.map((month) => ({
            month: month.label,
            revenue: customers.filter((customer) => {
                const date = new Date(customer.created_at);
                return `${date.getFullYear()}-${date.getMonth()}` === month.key;
            }).reduce((total, customer) => total + Number(customer.revenue || 0), 0),
        }));
        const latestRevenue = monthlyRevenue.at(-1)?.revenue || 0;
        const previousRevenue = monthlyRevenue.at(-2)?.revenue || 0;
        const growth = previousRevenue ? ((latestRevenue - previousRevenue) / previousRevenue) * 100 : latestRevenue ? 100 : 0;
        const pipeline = stageOrder.map((stage) => ({
            stage,
            customers: customers.filter((customer) => (customer.lead_status || "New") === stage).length,
        }));
        const sources = Object.entries(customers.reduce((total, customer) => {
            const source = customer.source || "Other";
            total[source] = (total[source] || 0) + 1;
            return total;
        }, {})).map(([name, value]) => ({ name, value }));
        const upcoming = openTasks.filter((task) => task.due_date).sort((a, b) => new Date(a.due_date) - new Date(b.due_date)).slice(0, 6);
        return { pipelineValue, openTasks, monthlyRevenue, latestRevenue, growth, pipeline, sources, upcoming };
    }, [customers, tasks]);

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar />
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                        <Box><Typography variant="h4" fontWeight={700}>Sales overview</Typography><Typography color="text.secondary">Your pipeline, follow-ups, and recent sales activity at a glance.</Typography></Box>
                        <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={() => navigate("/customers")}>Manage customers</Button>
                    </Stack>

                    <Grid container spacing={2.5} sx={{ mb: 3 }}>
                        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Customers" value={customers.length} detail={`${customers.filter((customer) => customer.lead_status === "Won").length} won`} icon={<PeopleIcon />} /></Grid>
                        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Pipeline value" value={money(analytics.pipelineValue)} detail="Excludes lost opportunities" icon={<PaidIcon />} color="success.main" /></Grid>
                        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Monthly revenue" value={money(analytics.latestRevenue)} detail={`${analytics.growth >= 0 ? "+" : ""}${analytics.growth.toFixed(0)}% vs. previous month`} icon={<TrendingUpIcon />} color="secondary.main" /></Grid>
                        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Open tasks" value={analytics.openTasks.length} detail="Follow-ups requiring attention" icon={<AssignmentIcon />} color="warning.main" /></Grid>
                    </Grid>

                    <Grid container spacing={3}>
                        <Grid item xs={12} lg={7}>
                            <Card sx={{ height: "100%" }}><CardContent>
                                <Typography variant="h6" fontWeight={700}>Monthly revenue</Typography>
                                <Typography variant="body2" color="text.secondary">Potential revenue added by new customers.</Typography>
                                <Box sx={{ height: 300, mt: 2 }}><ResponsiveContainer width="100%" height="100%"><LineChart data={analytics.monthlyRevenue}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis tickFormatter={(value) => `$${value / 1000}k`} /><Tooltip formatter={(value) => money(value)} /><Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></Box>
                            </CardContent></Card>
                        </Grid>
                        <Grid item xs={12} lg={5}>
                            <Card sx={{ height: "100%" }}><CardContent>
                                <Typography variant="h6" fontWeight={700}>Pipeline</Typography>
                                <Typography variant="body2" color="text.secondary">Customers by current sales stage.</Typography>
                                <Box sx={{ height: 300, mt: 2 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.pipeline}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="stage" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="customers" radius={[5, 5, 0, 0]} fill="#7b1fa2" /></BarChart></ResponsiveContainer></Box>
                            </CardContent></Card>
                        </Grid>
                        <Grid item xs={12} md={5}>
                            <Card sx={{ height: "100%" }}><CardContent>
                                <Typography variant="h6" fontWeight={700}>Lead sources</Typography>
                                <Typography variant="body2" color="text.secondary">Where your opportunities come from.</Typography>
                                <Box sx={{ height: 260, mt: 1 }}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={analytics.sources} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{analytics.sources.map((source, index) => <Cell key={source.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></Box>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>{analytics.sources.map((source, index) => <Chip key={source.name} size="small" label={`${source.name}: ${source.value}`} sx={{ borderLeft: `3px solid ${chartColors[index % chartColors.length]}` }} />)}</Stack>
                            </CardContent></Card>
                        </Grid>
                        <Grid item xs={12} md={7}>
                            <Card sx={{ height: "100%" }}><CardContent>
                                <Stack direction="row" alignItems="center" spacing={1}><NotificationsIcon color="warning" /><Typography variant="h6" fontWeight={700}>Reminders</Typography></Stack>
                                <Typography variant="body2" color="text.secondary">Your next customer follow-ups.</Typography>
                                <List disablePadding sx={{ mt: 1 }}>
                                    {analytics.upcoming.length === 0 && <Typography color="text.secondary" sx={{ py: 4 }}>No upcoming dated tasks.</Typography>}
                                    {analytics.upcoming.map((task) => { const overdue = new Date(task.due_date) < new Date(); return <ListItem key={task.id} disableGutters divider secondaryAction={<Chip size="small" label={overdue ? "Overdue" : task.task_type} color={overdue ? "error" : "default"} />}><ListItemText primary={task.title} secondary={dateTime(task.due_date)} /></ListItem>; })}
                                </List>
                                <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate("/tasks")} sx={{ mt: 1 }}>View all tasks</Button>
                            </CardContent></Card>
                        </Grid>
                        <Grid item xs={12}>
                            <AIWorkspace />
                        </Grid>
                        <Grid item xs={12}>
                            <Card><CardContent>
                                <Typography variant="h6" fontWeight={700}>Recent activity</Typography>
                                <List disablePadding sx={{ mt: 1 }}>
                                    {activities.length === 0 && <Typography color="text.secondary" sx={{ py: 3 }}>Activity will appear here as you work with customers.</Typography>}
                                    {activities.map((activity, index) => <Box key={activity.id}><ListItem disableGutters><ListItemText primary={activity.action} secondary={`${activity.details || ""} · ${dateTime(activity.created_at)}`} /></ListItem>{index < activities.length - 1 && <Divider />}</Box>)}
                                </List>
                            </CardContent></Card>
                        </Grid>
                    </Grid>
                </Container>
            </Box>
        </Box>
    );
}

export default Dashboard;
