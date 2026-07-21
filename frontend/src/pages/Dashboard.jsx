import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowForward as ArrowForwardIcon,
    Assignment as AssignmentIcon,
    NotificationsActive as NotificationsIcon,
    Paid as PaidIcon,
    People as PeopleIcon,
    TrendingUp as TrendingUpIcon,
    DragIndicator as DragHandle,
    AutoAwesome as AutoAwesomeIcon,
    CheckCircle as CheckCircleIcon,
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
import CustomTooltip from "../components/CustomTooltip";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Chip,
    Container,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    Skeleton,
    Stack,
    Tooltip as MuiTooltip,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
    useTheme,
} from "@mui/material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AIWorkspace from "../components/AIWorkspace";
import SearchModal from "../components/SearchModal";
import SalesPipelineFunnel from "../components/SalesPipelineFunnel";
import RevenueTrend from "../components/RevenueTrend";
import CustomerDistribution from "../components/CustomerDistribution";
import TaskCompletionDonut from "../components/TaskCompletionDonut";
import CustomerGrowthChart from "../components/CustomerGrowthChart";
import AILeadDistribution from "../components/AILeadDistribution";
import RevenueByStage from "../components/RevenueByStage";
import ActivityHeatmap from "../components/ActivityHeatmap";
import UpcomingTasksTimeline from "../components/UpcomingTasksTimeline";
import RecentActivityFeed from "../components/RecentActivityFeed";
import api from "../services/api";
import { useSettings } from "../contexts/SettingsContext";

const stageOrder = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];
const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f"];

function MetricCard({ label, value, detail, icon, color = "primary.main" }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    return (
        <Card
            sx={{
                height: "100%",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                border: `1px solid ${theme.palette.divider}`,
                "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: isDark 
                        ? "0 8px 32px rgba(0,0,0,0.4)" 
                        : "0 8px 32px rgba(0,0,0,0.1)",
                },
            }}
        >
            <CardContent>
                <MuiTooltip title="Drag to reorder" arrow placement="top">
                    <Box sx={{ 
                        position: "absolute", 
                        top: 4, 
                        right: 4, 
                        opacity: 0, 
                        transition: "opacity 0.2s",
                        cursor: "grab",
                        color: "text.disabled",
                        "&:hover": { opacity: 1 }
                    }}>
                        <DragHandle sx={{ fontSize: 16 }} />
                    </Box>
                </MuiTooltip>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography 
                            variant="overline" 
                            sx={{ 
                                fontWeight: 600, 
                                letterSpacing: "0.5px",
                                color: "text.secondary",
                                fontSize: "0.7rem",
                                textTransform: "uppercase",
                            }}
                        >
                            {label}
                        </Typography>
                        <Typography 
                            variant="h3" 
                            fontWeight={700} 
                            sx={{ 
                                mt: 0.75,
                                fontSize: { xs: "1.75rem", sm: "2rem", md: "2.25rem" },
                                lineHeight: 1.2,
                                wordBreak: "break-word",
                            }}
                        >
                            {value}
                        </Typography>
                        {detail && (
                            <Typography 
                                variant="body2" 
                                color="text.secondary" 
                                sx={{ 
                                    mt: 0.75,
                                    fontSize: "0.8rem",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                }}
                            >
                                {detail}
                            </Typography>
                        )}
                    </Box>
                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: 2.5,
                            bgcolor: isDark ? "action.hover" : `${color}15`,
                            color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            ml: 2,
                            flexShrink: 0,
                        }}
                    >
                        {icon}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
}

function ChartCard({ title, subtitle, children, sx, action }) {
    const theme = useTheme();

    return (
        <Card
            sx={{
                height: "100%",
                transition: "all 0.3s ease",
                border: `1px solid ${theme.palette.divider}`,
                "&:hover": {
                    boxShadow: theme.shadows[4],
                },
                ...sx,
            }}
        >
            <CardContent>
                <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ fontSize: "1.1rem", mb: 0.5 }}>
                            {title}
                        </Typography>
                        {subtitle && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.85rem" }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    {action && <Box sx={{ ml: 2 }}>{action}</Box>}
                </Box>
                {children}
            </CardContent>
        </Card>
    );
}

function Dashboard() {
    const navigate = useNavigate();
    const theme = useTheme();
    const { settings } = useSettings();
    const currency = settings.currency || "USD";
    const visibleKpis = settings.visible_kpis || [];
    const [customers, setCustomers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [kpiOrder, setKpiOrder] = useState(() => {
        const saved = localStorage.getItem("kpiOrder");
        return saved ? JSON.parse(saved) : null;
    });
    const [searchOpen, setSearchOpen] = useState(false);
    const [revenueRange, setRevenueRange] = useState("30D");

    const money = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);
    const dateTime = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError("");
        Promise.all([api.get("/customers/"), api.get("/tasks/"), api.get("/activity-logs/?limit=8"), api.get("/analytics/")])
            .then(([customerResponse, taskResponse, activityResponse, analyticsResponse]) => {
                if (!mounted) return;
                setCustomers(customerResponse.data);
                setTasks(taskResponse.data);
                setActivities(activityResponse.data);
                setAnalytics(analyticsResponse.data);
                setLastUpdated(new Date());
            })
            .catch((err) => {
                if (!mounted) return;
                setError(err.response?.data?.detail || "Unable to load dashboard data.");
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => { mounted = false; };
    }, []);

    const handleDragStart = (e, index) => {
        e.dataTransfer.setData("text/plain", index);
        e.currentTarget.style.opacity = "0.5";
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, index) => {
        e.preventDefault();
        const fromIndex = parseInt(e.dataTransfer.getData("text/plain"));
        if (fromIndex === index) return;

        const newOrder = [...kpiOrder];
        const [moved] = newOrder.splice(fromIndex, 1);
        newOrder.splice(index, 0, moved);
        setKpiOrder(newOrder);
        localStorage.setItem("kpiOrder", JSON.stringify(newOrder));
        e.currentTarget.style.opacity = "1";
    };

    const handleDragEnd = (e) => {
        e.currentTarget.style.opacity = "1";
    };

    const getKpiOrder = () => {
        if (kpiOrder) return kpiOrder;
        return ["totalCustomers", "totalPipelineValue", "monthlyRevenue", "revenueThisQuarter", "avgDealValue", "wonRevenue", "lostRevenue", "revenueGrowth", "activeCustomers", "newCustomersThisMonth", "leadConversionRate", "winRate", "lossRate", "dealsWon", "dealsLost", "qualifiedLeads", "openTasks", "completedTasks", "overdueTasks", "tasksDueToday", "tasksDueThisWeek", "completionRate", "pipelineNew", "pipelineContacted", "pipelineQualified", "pipelineProposal", "pipelineWon", "pipelineLost"];
    };

    const orderedKpis = getKpiOrder().filter((id) => visibleKpis.includes(id));

    const mappedAnalytics = useMemo(() => {
        if (!analytics) return {};
        const d = analytics;
        const openTasks = d.kpis.openTasks || 0;
        const completedTasks = d.kpis.completedTasks || 0;
        const overdueTasks = d.kpis.overdueTasks || 0;
        const wonCustomers = d.pipeline?.find((p) => p.stage === "Won")?.customers || 0;
        const lostCustomers = d.pipeline?.find((p) => p.stage === "Lost")?.customers || 0;
        return {
            ...d,
            pipeline: d.pipeline || [],
            pipelineValue: d.kpis?.pipelineValue || 0,
            totalRevenue: d.kpis?.wonRevenue + d.kpis?.lostRevenue || 0,
            openTasks,
            overdueTasks,
            completedTasks,
            tasksDueToday: d.kpis?.tasksDueToday || 0,
            tasksDueThisWeek: d.kpis?.tasksDueThisWeek || 0,
            completionRate: d.kpis?.completionRate || 0,
            wonRevenue: d.kpis?.wonRevenue || 0,
            lostRevenue: d.kpis?.lostRevenue || 0,
            avgDealValue: d.kpis?.avgDealValue || 0,
            revenueThisQuarter: d.kpis?.revenueThisQuarter || 0,
            leadConversion: d.kpis?.leadConversionRate || 0,
            winRate: d.kpis?.winRate || 0,
            lossRate: d.kpis?.lossRate || 0,
            proposalConversionRate: d.kpis?.proposalConversionRate || 0,
            newCustomersThisMonth: d.kpis?.newCustomersThisMonth || 0,
            monthlyRevenue: d.customerGrowth?.map((g) => ({ month: g.month, revenue: 0 })) || [],
            latestRevenue: d.kpis?.monthlyRevenue || 0,
            growth: d.kpis?.revenueGrowth || 0,
            sources: d.sources || [],
            upcoming: d.upcoming || {},
            sortedActivities: d.sortedActivities || [],
            customerGrowth: d.customerGrowth || [],
            customerDistribution: d.customerDistribution || [],
            stageRevenue: d.stageRevenue || [],
            taskCompletion: d.taskCompletion || { completed: 0, pending: 0, overdue: 0 },
            wonCustomersCount: wonCustomers,
            lostCustomersCount: lostCustomers,
        };
    }, [analytics]);

    const a = mappedAnalytics;

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar onSearchClick={() => setSearchOpen(true)} />
                <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError("")}>
                            {error}
                        </Alert>
                    )}

                    <Stack 
                        direction={{ xs: "column", sm: "row" }} 
                        alignItems={{ xs: "flex-start", sm: "center" }} 
                        justifyContent="space-between" 
                        spacing={2.5} 
                        sx={{ mb: 4 }}
                    >
                        <Box>
                            <Typography 
                                variant="h4" 
                                fontWeight={800} 
                                sx={{ 
                                    fontSize: { xs: "1.75rem", sm: "2rem", md: "2.25rem" },
                                    letterSpacing: "-0.02em",
                                    lineHeight: 1.2,
                                }}
                            >
                                Sales overview
                            </Typography>
                            <Typography 
                                color="text.secondary" 
                                sx={{ 
                                    mt: 0.75,
                                    fontSize: { xs: "0.875rem", sm: "0.95rem" },
                                    maxWidth: { xs: "100%", md: 500 },
                                }}
                            >
                                Your pipeline, follow-ups, and recent sales activity at a glance.
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            endIcon={<ArrowForwardIcon />}
                            onClick={() => navigate("/customers")}
                            sx={{
                                px: 3,
                                py: 1.25,
                                borderRadius: 2.5,
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: "0.95rem",
                                boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
                                "&:hover": {
                                    boxShadow: "0 6px 20px rgba(25, 118, 210, 0.4)",
                                    transform: "translateY(-1px)",
                                },
                                transition: "all 0.2s ease",
                            }}
                        >
                            Manage customers
                        </Button>
                    </Stack>

                    <Box sx={{ 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "flex-end",
                        mb: 2,
                        mt: -1,
                    }}>
                        <Tooltip title="Drag cards to rearrange. Last data refresh.">
                            <Typography variant="caption" color="text.secondary" sx={{ 
                                display: "flex", 
                                alignItems: "center", 
                                gap: 0.5,
                                fontSize: "0.75rem",
                            }}>
                                <Box sx={{ 
                                    width: 6, 
                                    height: 6, 
                                    borderRadius: "50%", 
                                    bgcolor: loading ? "warning.main" : "success.main",
                                }} />
                                Updated: {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </Typography>
                        </Tooltip>
                    </Box>

                    {loading ? (
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            {Array.from({ length: 6 }).map((_, i) => (
                                <Grid size={{ xs: 12, sm: 6, lg: 2 }} key={i}>
                                    <Card sx={{ height: "100%", border: `1px solid ${theme.palette.divider}` }}>
                                        <CardContent>
                                            <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1 }} />
                                            <Skeleton variant="text" width="40%" height={40} sx={{ mb: 1 }} />
                                            <Skeleton variant="text" width="80%" height={16} />
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    ) : (
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            {orderedKpis.map((kpiId, index) => {
                                const kpiMap = {
                                    totalCustomers: { label: "Total Customers", value: customers.length, detail: `${a.wonCustomersCount} won`, icon: <PeopleIcon /> },
                                    totalPipelineValue: { label: "Pipeline Value", value: money(a.pipelineValue), detail: "Excluding lost", icon: <PaidIcon />, color: "success.main" },
                                    monthlyRevenue: { label: "Monthly Revenue", value: money(a.latestRevenue), detail: `${(a.growth || 0) >= 0 ? "+" : ""}${(a.growth || 0).toFixed(0)}% vs. previous`, icon: <TrendingUpIcon />, color: "secondary.main" },
                                    revenueThisQuarter: { label: "Revenue This Quarter", value: money(a.revenueThisQuarter), detail: "New customers this quarter", icon: <TrendingUpIcon />, color: "success.main" },
                                    avgDealValue: { label: "Avg Deal Value", value: money(a.avgDealValue), detail: "Based on won deals", icon: <PaidIcon />, color: "info.main" },
                                    wonRevenue: { label: "Won Revenue", value: money(a.wonRevenue), detail: `${a.wonCustomersCount} won`, icon: <TrendingUpIcon />, color: "success.main" },
                                    lostRevenue: { label: "Lost Revenue", value: money(a.lostRevenue), detail: `${a.lostCustomersCount} lost`, icon: <NotificationsIcon />, color: "error.main" },
                                    revenueGrowth: { label: "Revenue Growth", value: `${(a.growth || 0).toFixed(0)}%`, detail: "Month over month", icon: <TrendingUpIcon />, color: "secondary.main" },
                                    activeCustomers: { label: "Active Customers", value: customers.filter((c) => c.lead_status && !["New", "Lost"].includes(c.lead_status)).length, detail: "In pipeline", icon: <PeopleIcon />, color: "info.main" },
                                    newCustomersThisMonth: { label: "New Customers", value: a.newCustomersThisMonth, detail: "Added this month", icon: <PeopleIcon />, color: "primary.main" },
                                    returningCustomers: { label: "Returning Customers", value: "N/A", detail: "Requires history", icon: <PeopleIcon /> },
                                    customersContactedThisWeek: { label: "Contacted This Week", value: "N/A", detail: "Requires activity log", icon: <PeopleIcon /> },
                                    customersWithoutActivity30: { label: "No Activity 30d", value: "N/A", detail: "Requires activity log", icon: <PeopleIcon />, color: "warning.main" },
                                    leadConversionRate: { label: "Lead Conversion", value: `${a.leadConversion}%`, detail: `${a.wonCustomersCount} of ${customers.length} won`, icon: <ArrowForwardIcon />, color: "info.main" },
                                    winRate: { label: "Win Rate", value: `${a.winRate}%`, detail: "Won / (Won + Lost)", icon: <TrendingUpIcon />, color: "success.main" },
                                    lossRate: { label: "Loss Rate", value: `${a.lossRate}%`, detail: "Lost / (Won + Lost)", icon: <NotificationsIcon />, color: "error.main" },
                                    dealsWon: { label: "Deals Won", value: a.wonCustomersCount, detail: "Closed won", icon: <TrendingUpIcon />, color: "success.main" },
                                    dealsLost: { label: "Deals Lost", value: a.lostCustomersCount, detail: "Closed lost", icon: <TrendingUpIcon />, color: "error.main" },
                                    avgSalesCycle: { label: "Sales Cycle", value: "N/A", detail: "Requires stage history", icon: <TrendingUpIcon /> },
                                    qualifiedLeads: { label: "Qualified Leads", value: customers.filter((c) => c.lead_status === "Qualified").length, detail: "In Qualify stage", icon: <ArrowForwardIcon />, color: "info.main" },
                                    proposalConversionRate: { label: "Proposal Conversion", value: `${a.proposalConversionRate}%`, detail: "Proposal to Won", icon: <TrendingUpIcon />, color: "secondary.main" },
                                    openTasks: { label: "Open Tasks", value: a.openTasks, detail: "Follow-ups requiring attention", icon: <AssignmentIcon />, color: "warning.main" },
                                    completedTasks: { label: "Completed Tasks", value: a.completedTasks, detail: "All time", icon: <CheckCircleIcon />, color: "success.main" },
                                    overdueTasks: { label: "Overdue", value: a.overdueTasks, detail: "Past due date", icon: <NotificationsIcon />, color: "error.main" },
                                    tasksDueToday: { label: "Due Today", value: a.tasksDueToday, detail: "Tasks due now", icon: <AssignmentIcon />, color: "warning.main" },
                                    tasksDueThisWeek: { label: "Due This Week", value: a.tasksDueThisWeek, detail: "Next 7 days", icon: <AssignmentIcon />, color: "info.main" },
                                    completionRate: { label: "Completion Rate", value: `${a.completionRate}%`, detail: "Completed / Total", icon: <CheckCircleIcon />, color: "success.main" },
                                    avgTaskCompletionTime: { label: "Avg Completion Time", value: "N/A", detail: "Requires timestamps", icon: <AssignmentIcon /> },
                                    pipelineNew: { label: "New Leads", value: a.pipeline?.find((p) => p.stage === "New")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon /> },
                                    pipelineContacted: { label: "Contacted", value: a.pipeline?.find((p) => p.stage === "Contacted")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon /> },
                                    pipelineQualified: { label: "Qualified", value: a.pipeline?.find((p) => p.stage === "Qualified")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon /> },
                                    pipelineProposal: { label: "Proposal Sent", value: a.pipeline?.find((p) => p.stage === "Proposal")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon /> },
                                    pipelineNegotiation: { label: "Negotiation", value: a.pipeline?.find((p) => p.stage === "Negotiation")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon /> },
                                    pipelineWon: { label: "Won", value: a.pipeline?.find((p) => p.stage === "Won")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon />, color: "success.main" },
                                    pipelineLost: { label: "Lost", value: a.pipeline?.find((p) => p.stage === "Lost")?.customers || 0, detail: "In pipeline", icon: <PeopleIcon />, color: "error.main" },
                                    aiEmailsGenerated: { label: "AI Emails", value: "N/A", detail: "Coming soon", icon: <AutoAwesomeIcon /> },
                                    aiSummariesCreated: { label: "AI Summaries", value: "N/A", detail: "Coming soon", icon: <AutoAwesomeIcon /> },
                                    avgLeadScore: { label: "Avg Lead Score", value: "N/A", detail: "Requires AI scoring", icon: <AutoAwesomeIcon /> },
                                    hotLeads: { label: "Hot Leads", value: "N/A", detail: "Score > 80", icon: <AutoAwesomeIcon />, color: "error.main" },
                                    coldLeads: { label: "Cold Leads", value: "N/A", detail: "Score < 30", icon: <AutoAwesomeIcon />, color: "info.main" },
                                    leadsAnalyzedByAI: { label: "Leads Analyzed", value: "N/A", detail: "Requires AI data", icon: <AutoAwesomeIcon /> },
                                    followupsDueToday: { label: "Follow-ups Due", value: a.tasksDueToday, detail: "Due today", icon: <AssignmentIcon />, color: "warning.main" },
                                    followupsMissed: { label: "Follow-ups Missed", value: "N/A", detail: "Requires tracking", icon: <NotificationsIcon />, color: "error.main" },
                                    customersWithoutFollowup: { label: "No Follow-up", value: "N/A", detail: "Requires tracking", icon: <PeopleIcon />, color: "warning.main" },
                                    longestIdleLead: { label: "Longest Idle Lead", value: "N/A", detail: "Requires activity log", icon: <PeopleIcon /> },
                                };
                                const kpi = kpiMap[kpiId];
                                if (!kpi) return null;
                                return (
                                    <Grid size={{ xs: 6, sm: 4, lg: 2 }} key={kpiId}>
                                        <Box
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, index)}
                                            onDragOver={handleDragOver}
                                            onDrop={(e) => handleDrop(e, index)}
                                            onDragEnd={handleDragEnd}
                                            sx={{ 
                                                cursor: "grab",
                                                "&:active": { cursor: "grabbing" },
                                                "&:hover": { 
                                                    "& .drag-handle": { opacity: 1 }
                                                }
                                            }}
                                        >
                                            <MetricCard 
                                                label={kpi.label} 
                                                value={kpi.value} 
                                                detail={kpi.detail} 
                                                icon={kpi.icon} 
                                                color={kpi.color || "primary.main"}
                                            />
                                        </Box>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    )}

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, lg: 8 }}>
                            <ChartCard title="Revenue Trend" subtitle="Track revenue over time" action={<ToggleButtonGroup size="small" value={revenueRange} exclusive onChange={(e, val) => val && setRevenueRange(val)} sx={{ "& .MuiToggleButton-root": { py: 0.25, px: 1, fontSize: "0.7rem", border: `1px solid ${theme.palette.divider}` }, "& .Mui-selected": { bgcolor: "primary.main", color: "primary.contrastText" } }}><ToggleButton value="30D">30D</ToggleButton><ToggleButton value="6M">6M</ToggleButton><ToggleButton value="Q">Q</ToggleButton><ToggleButton value="1Y">1Y</ToggleButton></ToggleButtonGroup>}>
                                <RevenueTrend data={a.revenueTrendData} loading={loading} range={revenueRange} onRangeChange={(e, val) => val && setRevenueRange(val)} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, lg: 4 }}>
                            <ChartCard title="Pipeline Funnel" subtitle="Deal progression">
                                <SalesPipelineFunnel pipeline={a.pipeline || []} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <ChartCard title="Customer Growth" subtitle="New vs active customers">
                                <CustomerGrowthChart customerGrowth={a.customerGrowth} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <ChartCard title="AI Lead Distribution" subtitle="Lead temperature breakdown">
                                <AILeadDistribution pipeline={{ hotLeads: a.pipeline?.find((p) => p.stage === "Won")?.customers || 0, warmLeads: a.pipeline?.find((p) => p.stage === "Qualified")?.customers || 0, coldLeads: a.pipeline?.find((p) => p.stage === "New")?.customers || 0 }} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <ChartCard title="Recent Activity" subtitle="Latest updates from your CRM">
                                <RecentActivityFeed sortedActivities={a.sortedActivities} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <ChartCard title="Upcoming Tasks" subtitle="Your next follow-ups">
                                <UpcomingTasksTimeline groupedUpcoming={a.groupedUpcoming} loading={loading} onViewAll={() => navigate("/tasks")} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <ActivityHeatmap activities={activities} loading={loading} />
                        </Grid>

                        <Grid size={{ xs: 12, md: 5 }}>
                            <ChartCard title="Customer Distribution" subtitle="Top cities">
                                <CustomerDistribution data={a.customerDistribution} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 7 }}>
                            <ChartCard title="Revenue by Stage" subtitle="Pipeline value by stage">
                                <RevenueByStage stageRevenue={a.stageRevenue} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 5 }}>
                            <ChartCard title="Task Completion" subtitle="Overall task status">
                                <TaskCompletionDonut tasks={tasks} loading={loading} />
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12, md: 7 }}>
                            <ChartCard title="Lead Sources" subtitle="Where opportunities come from">
                                <Box sx={{ height: { xs: 250, md: 260 }, position: "relative" }}>
                                    {loading ? (
                                        <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 2 }} />
                                    ) : (
                                        <>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie data={a.sources || []} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4} cx="50%" cy="50%">
                                                            {(a.sources || []).map((source, index) => <Cell key={source.name} fill={chartColors[index % chartColors.length]} stroke="none" />)}
                                                    </Pie>
                                                    <Tooltip content={<CustomTooltip />} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                {!loading && a.sources?.length > 0 && (
                                                <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
                                                    <Typography variant="h5" fontWeight={700}>{a.sources.reduce((sum, s) => sum + s.value, 0)}</Typography>
                                                    <Typography variant="caption" color="text.secondary">Total</Typography>
                                                </Box>
                                            )}
                                        </>
                                    )}
                                </Box>
                                {!loading && a.sources?.length > 0 && (
                                    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mt: 2.5 }}>
                                        {a.sources.slice(0, 5).map((source, index) => (
                                            <Chip key={source.name} size="small" label={`${source.name}: ${source.value}`} sx={{ borderLeft: `3px solid ${chartColors[index % chartColors.length]}`, fontWeight: 500, fontSize: "0.75rem" }} />
                                        ))}
                                    </Stack>
                                )}
                            </ChartCard>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Box sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: "hidden" }}>
                                <AIWorkspace />
                            </Box>
                        </Grid>
                    </Grid>
                </Container>
                <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
            </Box>
        </Box>
    );
}

export default Dashboard;
