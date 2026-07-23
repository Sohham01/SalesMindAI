import { useEffect, useMemo, memo, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowForward as ArrowForwardIcon,
    Close as CloseIcon,
    DragIndicator as DragHandle,
    FilterAlt as FilterIcon,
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
    Chip,
    Container,
    Grid,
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
import ConversionFunnel from "../components/ConversionFunnel";
import TaskStatusDistribution from "../components/TaskStatusDistribution";
import RevenueBySource from "../components/RevenueBySource";
import WonLostTrend from "../components/WonLostTrend";
import RevenueByIndustry from "../components/RevenueByIndustry";
import RevenueByPriority from "../components/RevenueByPriority";
import RevenueForecast from "../components/RevenueForecast";
import StageConversion from "../components/StageConversion";
import FollowUpSuggestions from "../components/FollowUpSuggestions";
import api from "../services/api";
import { useSettings } from "../contexts/SettingsContext";
import { kpiDefinitions, defaultKpiOrder } from "../config/kpiDefinitions";
import { chartColors, animationConfig } from "../config/chartTheme";

function useAnimatedNumber(target, duration = 800) {
    const [display, setDisplay] = useState(0);
    const raf = useRef(null);
    const start = useRef(null);
    const from = useRef(0);

    useEffect(() => {
        const numTarget = typeof target === "number" ? target : null;
        if (numTarget === null) {
            setDisplay(target);
            return;
        }
        from.current = typeof display !== "number" ? 0 : display;
        start.current = null;
        const step = (ts) => {
            if (!start.current) start.current = ts;
            const progress = Math.min((ts - start.current) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(from.current + (numTarget - from.current) * eased));
            if (progress < 1) raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
        return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    }, [target, duration]);

    return display;
}

const colorToRgba = (color, alpha) => {
    if (!color) return `rgba(25,118,210,${alpha})`;
    if (color.startsWith("#")) {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r},${g},${b},${alpha})`;
    }
    return color;
};

const MetricCard = memo(function MetricCard({ label, value, detail, icon, color = "primary.main" }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";
    const numericValue = typeof value === "string" && value.startsWith("$")
        ? parseInt(value.replace(/[^0-9-]/g, ""), 10) || 0
        : typeof value === "number"
            ? value
            : null;
    const prefix = typeof value === "string" && value.startsWith("$") ? "$" : "";
    const suffix = typeof value === "string" && value.endsWith("%") ? "%" : "";
    const animated = useAnimatedNumber(numericValue ?? 0);
    const displayValue = numericValue !== null ? `${prefix}${animated.toLocaleString()}${suffix}` : value;

    return (
        <Card
            sx={{
                height: "100%",
                position: "relative",
                overflow: "hidden",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                border: `1px solid ${theme.palette.divider}`,
                "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: isDark
                        ? "0 8px 32px rgba(0,0,0,0.4)"
                        : `0 8px 32px ${colorToRgba(color, 0.15)}`,
                    borderColor: colorToRgba(color, 0.3),
                },
                "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: `linear-gradient(90deg, ${color}, ${colorToRgba(color, 0.4)})`,
                    opacity: 0,
                    transition: "opacity 0.3s",
                },
                "&:hover::before": {
                    opacity: 1,
                },
            }}
        >
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                <MuiTooltip title="Drag to reorder" arrow placement="top">
                    <Box
                        sx={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            opacity: 0,
                            transition: "opacity 0.2s",
                            cursor: "grab",
                            color: "text.disabled",
                            "&:hover": { opacity: 1 },
                            "& .drag-handle": { opacity: 0 },
                        }}
                    >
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
                                fontSize: "0.65rem",
                                textTransform: "uppercase",
                            }}
                        >
                            {label}
                        </Typography>
                        <Typography
                            variant="h3"
                            fontWeight={800}
                            sx={{
                                mt: 0.5,
                                fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem" },
                                lineHeight: 1.2,
                                wordBreak: "break-word",
                                background: `linear-gradient(135deg, ${theme.palette.text.primary}, ${colorToRgba(color, 0.8)})`,
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                backgroundClip: "text",
                            }}
                        >
                            {displayValue}
                        </Typography>
                        {detail && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mt: 0.5,
                                    fontSize: "0.75rem",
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
                            p: 1.25,
                            borderRadius: 2.5,
                            background: `linear-gradient(135deg, ${colorToRgba(color, 0.12)}, ${colorToRgba(color, 0.04)})`,
                            color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            ml: 1.5,
                            flexShrink: 0,
                            border: `1px solid ${colorToRgba(color, 0.1)}`,
                        }}
                    >
                        {icon}
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
});

const ChartCard = memo(function ChartCard({ title, subtitle, children, sx, action }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    return (
        <Card
            sx={{
                height: "100%",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                border: `1px solid ${theme.palette.divider}`,
                position: "relative",
                overflow: "hidden",
                "&:hover": {
                    boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.3)" : "0 8px 24px rgba(0,0,0,0.08)",
                    borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
                },
                ...sx,
            }}
        >
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ fontSize: "1rem", mb: 0.25 }}>
                            {title}
                        </Typography>
                        {subtitle && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8rem" }}>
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
});

function Dashboard() {
    const navigate = useNavigate();
    const theme = useTheme();
    const { settings } = useSettings();
    const currency = settings.currency || "USD";
    const visibleKpis = settings.visible_kpis || [];
    const visibleCharts = settings.visible_charts || [];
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
    const [dashboardFilter, setDashboardFilter] = useState(null);

    const money = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

    const handleFilter = useCallback((type, value, label) => {
        setDashboardFilter((prev) => {
            if (prev && prev.type === type && prev.value === value) return null;
            return { type, value, label };
        });
    }, []);

    const clearFilter = useCallback(() => setDashboardFilter(null), []);

    const filteredCustomers = useMemo(() => {
        if (!dashboardFilter) return customers;
        const { type, value } = dashboardFilter;
        return customers.filter((c) => {
            if (type === "stage") return c.lead_status === value;
            if (type === "source") return c.source === value;
            if (type === "city") return c.city === value;
            if (type === "industry") return c.industry === value;
            if (type === "priority") return c.priority === value;
            if (type === "month") {
                if (!c.created_at) return false;
                const d = new Date(c.created_at);
                const label = d.toLocaleString("default", { month: "short", year: "numeric" });
                return label === value;
            }
            return true;
        });
    }, [customers, dashboardFilter]);

    const filteredTasks = useMemo(() => {
        if (!dashboardFilter) return tasks;
        const { type, value } = dashboardFilter;
        if (type === "taskStatus") {
            return tasks.filter((t) => {
                if (value === "Overdue") return t.due_date && new Date(t.due_date) < new Date() && t.status !== "Completed";
                return t.status === value;
            });
        }
        if (type === "stage" || type === "source" || type === "city" || type === "industry" || type === "priority" || type === "month") {
            const matchCustomerIds = new Set(filteredCustomers.map((c) => c.id));
            return tasks.filter((t) => t.customer_id && matchCustomerIds.has(t.customer_id));
        }
        return tasks;
    }, [tasks, dashboardFilter, filteredCustomers]);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError("");
        Promise.all([
            api.get("/customers/"),
            api.get("/tasks/"),
            api.get("/activity-logs/?limit=365"),
            api.get(`/analytics/?date_range=${revenueRange}`),
        ])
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
    }, [revenueRange]);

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
        return defaultKpiOrder;
    };

    const orderedKpis = getKpiOrder().filter((id) => visibleKpis.includes(id));

    const a = useMemo(() => {
        if (!analytics) return {};
        const d = analytics;
        const wonCustomers = d.pipeline?.find((p) => p.stage === "Won")?.customers || 0;
        const lostCustomers = d.pipeline?.find((p) => p.stage === "Lost")?.customers || 0;
        return {
            ...d,
            pipeline: d.pipeline || [],
            pipelineValue: d.kpis?.pipelineValue || 0,
            totalRevenue: d.kpis?.wonRevenue + d.kpis?.lostRevenue || 0,
            openTasks: d.kpis?.openTasks || 0,
            overdueTasks: d.kpis?.overdueTasks || 0,
            completedTasks: d.kpis?.completedTasks || 0,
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
            revenueTrendData: d.revenueTrendData || [],
            revenueBySource: d.revenueBySource || [],
            groupedUpcoming: d.upcoming || {},
            revenueByIndustry: d.revenueByIndustry || [],
            revenueByPriority: d.revenueByPriority || [],
            wonLostTrend: d.wonLostTrend || [],
            stageConversion: d.stageConversion || [],
            revenueForecast: d.revenueForecast || 0,
        };
    }, [analytics]);

    const getKpiValue = (kpiId) => {
        const fc = filteredCustomers;
        const ft = filteredTasks;
        const map = {
            totalCustomers: { value: fc.length, detail: `${a.wonCustomersCount} won` },
            totalPipelineValue: { value: money(a.pipelineValue), detail: "Excluding lost" },
            monthlyRevenue: { value: money(a.latestRevenue), detail: `${(a.growth || 0) >= 0 ? "+" : ""}${(a.growth || 0).toFixed(0)}% vs. previous` },
            revenueThisQuarter: { value: money(a.revenueThisQuarter), detail: "New customers this quarter" },
            avgDealValue: { value: money(a.avgDealValue), detail: "Based on won deals" },
            wonRevenue: { value: money(a.wonRevenue), detail: `${a.wonCustomersCount} won` },
            lostRevenue: { value: money(a.lostRevenue), detail: `${a.lostCustomersCount} lost` },
            revenueGrowth: { value: `${(a.growth || 0).toFixed(0)}%`, detail: "Month over month" },
            activeCustomers: { value: fc.filter((c) => c.lead_status && !["New", "Lost"].includes(c.lead_status)).length, detail: "In pipeline" },
            newCustomersThisMonth: { value: a.newCustomersThisMonth, detail: "Added this month" },
            returningCustomers: { value: fc.filter((c) => c.lead_status && !["New", "Lost"].includes(c.lead_status) && c.created_at && new Date(c.created_at) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length, detail: "Active >30 days" },
            customersContactedThisWeek: { value: a.sortedActivities?.filter((act) => act.action && (act.action.includes("Email") || act.action.includes("Call") || act.action.includes("Meeting"))).length || 0, detail: "Recent contact activities" },
            customersWithoutActivity30: { value: fc.filter((c) => !c.updated_at || (new Date() - new Date(c.updated_at)) > 30 * 24 * 60 * 60 * 1000).length, detail: "No activity in 30+ days" },
            leadConversionRate: { value: `${a.leadConversion}%`, detail: `${a.wonCustomersCount} of ${fc.length} won` },
            winRate: { value: `${a.winRate}%`, detail: "Won / (Won + Lost)" },
            lossRate: { value: `${a.lossRate}%`, detail: "Lost / (Won + Lost)" },
            dealsWon: { value: a.wonCustomersCount, detail: "Closed won" },
            dealsLost: { value: a.lostCustomersCount, detail: "Closed lost" },
            avgSalesCycle: { value: "N/A", detail: "Requires stage history" },
            qualifiedLeads: { value: fc.filter((c) => c.lead_status === "Qualified").length, detail: "In Qualify stage" },
            proposalConversionRate: { value: `${a.proposalConversionRate}%`, detail: "Proposal to Won" },
            openTasks: { value: ft.filter((t) => t.status !== "Completed").length, detail: "Follow-ups requiring attention" },
            completedTasks: { value: ft.filter((t) => t.status === "Completed").length, detail: "All time" },
            overdueTasks: { value: ft.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "Completed").length, detail: "Past due date" },
            tasksDueToday: { value: ft.filter((t) => { if (!t.due_date) return false; const d = new Date(t.due_date); const now = new Date(); return d.toDateString() === now.toDateString(); }).length, detail: "Tasks due now" },
            tasksDueThisWeek: { value: ft.filter((t) => { if (!t.due_date) return false; const d = new Date(t.due_date); const now = new Date(); const week = new Date(now); week.setDate(week.getDate() + 7); return d >= now && d <= week; }).length, detail: "Next 7 days" },
            completionRate: { value: `${ft.length ? Math.round((ft.filter((t) => t.status === "Completed").length / ft.length) * 100) : 0}%`, detail: "Completed / Total" },
            avgTaskCompletionTime: { value: "N/A", detail: "Requires timestamps" },
            pipelineNew: { value: fc.filter((c) => c.lead_status === "New").length, detail: "In pipeline" },
            pipelineContacted: { value: fc.filter((c) => c.lead_status === "Contacted").length, detail: "In pipeline" },
            pipelineQualified: { value: fc.filter((c) => c.lead_status === "Qualified").length, detail: "In pipeline" },
            pipelineProposal: { value: fc.filter((c) => c.lead_status === "Proposal").length, detail: "In pipeline" },
            pipelineNegotiation: { value: fc.filter((c) => c.lead_status === "Negotiation").length, detail: "In pipeline" },
            pipelineWon: { value: fc.filter((c) => c.lead_status === "Won").length, detail: "In pipeline" },
            pipelineLost: { value: fc.filter((c) => c.lead_status === "Lost").length, detail: "In pipeline" },
            aiEmailsGenerated: { value: a.kpis?.aiEmailsGenerated || 0, detail: "AI-generated emails" },
            aiSummariesCreated: { value: a.kpis?.aiSummariesCreated || 0, detail: "AI meeting summaries" },
            avgLeadScore: { value: `${a.kpis?.avgLeadScore || 0}`, detail: "Revenue-weighted" },
            hotLeads: { value: a.kpis?.hotLeads || 0, detail: "High-priority leads" },
            coldLeads: { value: a.kpis?.coldLeads || 0, detail: "New or lost leads" },
            leadsAnalyzedByAI: { value: a.kpis?.leadsAnalyzedByAI || 0, detail: "AI-scored leads" },
            followupsDueToday: { value: ft.filter((t) => { if (!t.due_date) return false; const d = new Date(t.due_date); const now = new Date(); return d.toDateString() === now.toDateString(); }).length, detail: "Due today" },
            followupsMissed: { value: fc.filter((c) => c.lead_status && !["Won", "Lost"].includes(c.lead_status) && c.updated_at && (new Date() - new Date(c.updated_at)) > 14 * 24 * 60 * 60 * 1000).length, detail: "Inactive >14 days" },
            customersWithoutFollowup: { value: fc.filter((c) => c.lead_status && !["Won", "Lost"].includes(c.lead_status)).length, detail: "Active pipeline leads" },
            longestIdleLead: { value: (() => { const active = fc.filter((c) => c.lead_status && !["Won", "Lost"].includes(c.lead_status) && c.updated_at); if (!active.length) return "N/A"; const oldest = active.reduce((min, c) => new Date(c.updated_at) < new Date(min.updated_at) ? c : min); const days = Math.floor((new Date() - new Date(oldest.updated_at)) / (24 * 60 * 60 * 1000)); return `${days}d`; })(), detail: "Days since last update" },
        };
        return map[kpiId];
    };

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
                                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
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
                        <MuiTooltip title="Drag cards to rearrange. Last data refresh.">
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
                        </MuiTooltip>
                    </Box>

                    {dashboardFilter && (
                        <Box sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            mb: 3,
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                            border: "1px dashed",
                            borderColor: "primary.main",
                        }}>
                            <FilterIcon sx={{ fontSize: 18, color: "primary.main" }} />
                            <Typography variant="body2" fontWeight={600} color="primary.main">
                                Filtered by:
                            </Typography>
                            <Chip
                                label={dashboardFilter.label}
                                size="small"
                                onDelete={clearFilter}
                                color="primary"
                                variant="filled"
                                sx={{ fontWeight: 600, cursor: "pointer" }}
                                onClick={clearFilter}
                            />
                            <Typography variant="caption" color="text.secondary">
                                {filteredCustomers.length} customer{filteredCustomers.length !== 1 ? "s" : ""} · {filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""}
                            </Typography>
                        </Box>
                    )}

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
                                const def = kpiDefinitions[kpiId];
                                const val = getKpiValue(kpiId);
                                if (!def || !val) return null;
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
                                            }}
                                        >
                                            <MetricCard
                                                label={def.label}
                                                value={val.value}
                                                detail={val.detail}
                                                icon={def.icon}
                                                color={def.color || "primary.main"}
                                            />
                                        </Box>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    )}

                    <Grid container spacing={2.5}>
                        {visibleCharts.includes("revenueTrend") && (
                            <Grid size={{ xs: 12, lg: 8 }}>
                                <ChartCard
                                    title="Revenue Trend"
                                    subtitle="Track revenue over time"
                                    action={
                                        <ToggleButtonGroup
                                            size="small"
                                            value={revenueRange}
                                            exclusive
                                            onChange={(e, val) => val && setRevenueRange(val)}
                                            sx={{
                                                "& .MuiToggleButton-root": {
                                                    py: 0.25,
                                                    px: 1.25,
                                                    fontSize: "0.7rem",
                                                    fontWeight: 600,
                                                },
                                                "& .Mui-selected": {
                                                    bgcolor: "primary.main",
                                                    color: "primary.contrastText",
                                                    "&:hover": { bgcolor: "primary.dark" },
                                                },
                                            }}
                                        >
                                            <ToggleButton value="30D">30D</ToggleButton>
                                            <ToggleButton value="6M">6M</ToggleButton>
                                            <ToggleButton value="Q">Q</ToggleButton>
                                            <ToggleButton value="1Y">1Y</ToggleButton>
                                        </ToggleButtonGroup>
                                    }
                                >
                                    <RevenueTrend data={a.revenueTrendData} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("pipelineFunnel") && (
                            <Grid size={{ xs: 12, lg: 4 }}>
                                <ChartCard title="Pipeline Funnel" subtitle="Deal progression">
                                    <SalesPipelineFunnel pipeline={a.pipeline || []} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("customerGrowth") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Customer Growth" subtitle="New vs active customers">
                                    <CustomerGrowthChart customerGrowth={a.customerGrowth} loading={loading} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("aiLeadDistribution") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="AI Lead Distribution" subtitle="Lead temperature breakdown">
                                    <AILeadDistribution pipeline={{ hotLeads: a.pipeline?.find((p) => p.stage === "Won")?.customers || 0, warmLeads: a.pipeline?.find((p) => p.stage === "Qualified")?.customers || 0, coldLeads: a.pipeline?.find((p) => p.stage === "New")?.customers || 0 }} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("recentActivity") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Recent Activity" subtitle="Latest updates from your CRM">
                                    <RecentActivityFeed sortedActivities={a.sortedActivities} loading={loading} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("upcomingTasks") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Upcoming Tasks" subtitle="Your next follow-ups">
                                    <UpcomingTasksTimeline groupedUpcoming={a.groupedUpcoming} loading={loading} onViewAll={() => navigate("/tasks")} />
                                </ChartCard>
                            </Grid>
                        )}

                        <Grid size={{ xs: 12, md: 6 }}>
                            <ChartCard title="Auto Follow-up Suggestions" subtitle="Leads needing attention">
                                <FollowUpSuggestions />
                            </ChartCard>
                        </Grid>

                        {visibleCharts.includes("activityHeatmap") && (
                            <Grid size={{ xs: 12 }}>
                                <ActivityHeatmap activities={activities} loading={loading} />
                            </Grid>
                        )}

                        {visibleCharts.includes("customerDistribution") && (
                            <Grid size={{ xs: 12, md: 5 }}>
                                <ChartCard title="Customer Distribution" subtitle="Top cities">
                                    <CustomerDistribution data={a.customerDistribution} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("revenueByStage") && (
                            <Grid size={{ xs: 12, md: 7 }}>
                                <ChartCard title="Revenue by Stage" subtitle="Pipeline value by stage">
                                    <RevenueByStage stageRevenue={a.stageRevenue} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("taskCompletion") && (
                            <Grid size={{ xs: 12, md: 5 }}>
                                <ChartCard title="Task Completion" subtitle="Overall task status">
                                    <TaskCompletionDonut tasks={tasks} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("leadSources") && (
                            <Grid size={{ xs: 12, md: 7 }}>
                                <ChartCard title="Lead Sources" subtitle="Where opportunities come from">
                                    <Box sx={{ height: { xs: 270, md: 290 }, position: "relative" }}>
                                        {loading ? (
                                            <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />
                                        ) : (
                                            <>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <defs>
                                                            {(a.sources || []).map((source, i) => (
                                                                <linearGradient key={source.name} id={`srcPieGrad-${i}`} x1="0" y1="0" x2="1" y2="1">
                                                                    <stop offset="0%" stopColor={chartColors[i % chartColors.length]} />
                                                                    <stop offset="100%" stopColor={chartColors[(i + 1) % chartColors.length]} />
                                                                </linearGradient>
                                                            ))}
                                                        </defs>
                                                        <Pie
                                                            data={a.sources || []}
                                                            dataKey="value"
                                                            nameKey="name"
                                                            innerRadius={60}
                                                            outerRadius={95}
                                                            paddingAngle={3}
                                                            cx="50%"
                                                            cy="50%"
                                                            stroke="none"
                                                            animationDuration={animationConfig.duration}
                                                            animationEasing={animationConfig.easing}
                                                            onClick={(data) => {
                                                                if (data && data.name) {
                                                                    handleFilter("source", data.name, `Source: ${data.name}`);
                                                                }
                                                            }}
                                                            style={{ cursor: "pointer" }}
                                                        >
                                                            {(a.sources || []).map((source, index) => (
                                                                <Cell key={source.name} fill={`url(#srcPieGrad-${index})`} />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip content={<CustomTooltip />} />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                                {!loading && a.sources?.length > 0 && (
                                                    <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
                                                        <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1 }}>
                                                            {a.sources.reduce((sum, s) => sum + s.value, 0)}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>Total</Typography>
                                                    </Box>
                                                )}
                                            </>
                                        )}
                                    </Box>
                                    {!loading && a.sources?.length > 0 && (
                                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                                            {a.sources.slice(0, 5).map((source, index) => (
                                                <Chip
                                                    key={source.name}
                                                    size="small"
                                                    label={`${source.name}: ${source.value}`}
                                                    sx={{
                                                        borderLeft: `3px solid ${chartColors[index % chartColors.length]}`,
                                                        fontWeight: 600,
                                                        fontSize: "0.72rem",
                                                        bgcolor: `${chartColors[index % chartColors.length]}08`,
                                                    }}
                                                />
                                            ))}
                                        </Stack>
                                    )}
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("conversionFunnel") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Conversion Funnel" subtitle="Stage-wise customer drop-off">
                                    <ConversionFunnel pipeline={a.pipeline || []} loading={loading} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("taskStatusDistribution") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Task Status" subtitle="Pending vs completed">
                                    <TaskStatusDistribution taskCompletion={a.taskCompletion} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("revenueBySource") && (
                            <Grid size={{ xs: 12 }}>
                                <ChartCard title="Revenue by Source" subtitle="Which channels drive revenue">
                                    <RevenueBySource revenueBySource={a.revenueBySource} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("wonLostTrend") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Won vs Lost Trend" subtitle="Revenue trajectories over 6 months">
                                    <WonLostTrend wonLostTrend={a.wonLostTrend} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("revenueForecast") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Revenue Forecast" subtitle="Weighted pipeline projection">
                                    <RevenueForecast revenueForecast={a.revenueForecast} stageRevenue={a.stageRevenue} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("stageConversion") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Stage Conversion" subtitle="Drop-off between pipeline stages">
                                    <StageConversion stageConversion={a.stageConversion} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("revenueByIndustry") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Revenue by Industry" subtitle="Revenue grouped by industry">
                                    <RevenueByIndustry revenueByIndustry={a.revenueByIndustry} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {visibleCharts.includes("revenueByPriority") && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <ChartCard title="Revenue by Priority" subtitle="High, medium, low breakdown">
                                    <RevenueByPriority revenueByPriority={a.revenueByPriority} loading={loading} onFilter={handleFilter} />
                                </ChartCard>
                            </Grid>
                        )}

                        {dashboardFilter && filteredCustomers.length > 0 && (
                            <Grid size={{ xs: 12 }}>
                                <ChartCard
                                    title={`Filtered Customers (${filteredCustomers.length})`}
                                    subtitle={`${dashboardFilter.label} — showing matching customers`}
                                    action={
                                        <Button size="small" onClick={() => navigate("/customers")} sx={{ textTransform: "none", fontWeight: 600 }}>
                                            View all
                                        </Button>
                                    }
                                >
                                    <Stack spacing={1}>
                                        {filteredCustomers.slice(0, 8).map((c) => (
                                            <Box
                                                key={c.id}
                                                onClick={() => navigate(`/customers/${c.id}`)}
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    p: 1.5,
                                                    borderRadius: 1.5,
                                                    bgcolor: "action.hover",
                                                    cursor: "pointer",
                                                    transition: "all 0.15s",
                                                    "&:hover": { bgcolor: "action.selected", transform: "translateX(4px)" },
                                                }}
                                            >
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                                    <Box sx={{
                                                        width: 32,
                                                        height: 32,
                                                        borderRadius: "50%",
                                                        bgcolor: "primary.main",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        color: "primary.contrastText",
                                                        fontWeight: 700,
                                                        fontSize: "0.75rem",
                                                    }}>
                                                        {(c.name || "?")[0].toUpperCase()}
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{c.company || "—"}</Typography>
                                                    </Box>
                                                </Box>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    {c.lead_status && (
                                                        <Chip
                                                            label={c.lead_status}
                                                            size="small"
                                                            sx={{
                                                                height: 22,
                                                                fontSize: "0.65rem",
                                                                fontWeight: 600,
                                                                bgcolor: c.lead_status === "Won" ? "success.main" : c.lead_status === "Lost" ? "error.main" : "primary.main",
                                                                color: "white",
                                                            }}
                                                        />
                                                    )}
                                                    {c.revenue > 0 && (
                                                        <Typography variant="caption" fontWeight={600} color="text.secondary">
                                                            {money(c.revenue)}
                                                        </Typography>
                                                    )}
                                                </Stack>
                                            </Box>
                                        ))}
                                        {filteredCustomers.length > 8 && (
                                            <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center", py: 1 }}>
                                                +{filteredCustomers.length - 8} more — click "View all" for full list
                                            </Typography>
                                        )}
                                    </Stack>
                                </ChartCard>
                            </Grid>
                        )}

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
