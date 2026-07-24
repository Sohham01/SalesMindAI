import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    FormControl,
    FormControlLabel,
    FormLabel,
    Grid,
    MenuItem,
    Paper,
    Radio,
    RadioGroup,
    Stack,
    Switch,
    TextField,
    Typography,
    Fade,
} from "@mui/material";
import {
    DarkMode as DarkModeIcon,
    LightMode as LightModeIcon,
    SettingsBrightness as SystemThemeIcon,
    CheckCircle as CheckCircleIcon,
    Palette as PaletteIcon,
    BarChart as ChartIcon,
    ViewKanban as KpiIcon,
    TaskAlt as TaskIcon,
    SmartToy as AiIcon,
    AttachMoney as CurrencyIcon,
    Lock as LockIcon,
} from "@mui/icons-material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SearchModal from "../components/SearchModal";
import { settingsApi } from "../services/settingsApi";
import { useThemeMode } from "../contexts/ThemeContext";
import { useSettings } from "../contexts/SettingsContext";
import { useToast } from "../contexts/ToastContext";

const kpiGroups = [
    {
        category: "Revenue",
        icon: <CurrencyIcon sx={{ fontSize: 18 }} />,
        items: [
            { id: "totalPipelineValue", label: "Total Pipeline Value" },
            { id: "monthlyRevenue", label: "Monthly Revenue" },
            { id: "revenueThisQuarter", label: "Revenue This Quarter" },
            { id: "avgDealValue", label: "Average Deal Value" },
            { id: "wonRevenue", label: "Won Revenue" },
            { id: "lostRevenue", label: "Lost Revenue" },
            { id: "revenueGrowth", label: "Revenue Growth (%)" },
        ],
    },
    {
        category: "Customers",
        icon: <KpiIcon sx={{ fontSize: 18 }} />,
        items: [
            { id: "totalCustomers", label: "Total Customers" },
            { id: "activeCustomers", label: "Active Customers" },
            { id: "newCustomersThisMonth", label: "New Customers (This Month)" },
            { id: "returningCustomers", label: "Returning Customers" },
            { id: "customersContactedThisWeek", label: "Customers Contacted This Week" },
            { id: "customersWithoutActivity30", label: "Customers Without Activity (30+ days)" },
        ],
    },
    {
        category: "Sales",
        items: [
            { id: "leadConversionRate", label: "Lead Conversion Rate" },
            { id: "winRate", label: "Win Rate" },
            { id: "lossRate", label: "Loss Rate" },
            { id: "dealsWon", label: "Deals Won" },
            { id: "dealsLost", label: "Deals Lost" },
            { id: "avgSalesCycle", label: "Average Sales Cycle (days)" },
            { id: "qualifiedLeads", label: "Qualified Leads" },
            { id: "proposalConversionRate", label: "Proposal Conversion Rate" },
        ],
    },
    {
        category: "Tasks",
        items: [
            { id: "openTasks", label: "Open Tasks" },
            { id: "completedTasks", label: "Completed Tasks" },
            { id: "overdueTasks", label: "Overdue Tasks" },
            { id: "tasksDueToday", label: "Tasks Due Today" },
            { id: "tasksDueThisWeek", label: "Tasks Due This Week" },
            { id: "completionRate", label: "Completion Rate" },
            { id: "avgTaskCompletionTime", label: "Average Task Completion Time" },
        ],
    },
    {
        category: "Pipeline",
        items: [
            { id: "pipelineNew", label: "New Leads" },
            { id: "pipelineContacted", label: "Contacted" },
            { id: "pipelineQualified", label: "Qualified" },
            { id: "pipelineProposal", label: "Proposal Sent" },
            { id: "pipelineNegotiation", label: "Negotiation" },
            { id: "pipelineWon", label: "Won" },
            { id: "pipelineLost", label: "Lost" },
        ],
    },
    {
        category: "AI Impact",
        icon: <AiIcon sx={{ fontSize: 18 }} />,
        items: [
            { id: "aiEmailsGenerated", label: "AI Emails Generated" },
            { id: "aiSummariesCreated", label: "AI Summaries Created" },
            { id: "avgLeadScore", label: "Average Lead Score" },
            { id: "hotLeads", label: "Hot Leads (Score > 80)" },
            { id: "coldLeads", label: "Cold Leads (Score < 30)" },
            { id: "leadsAnalyzedByAI", label: "Leads Analyzed by AI" },
        ],
    },
    {
        category: "Follow-up",
        items: [
            { id: "followupsDueToday", label: "Follow-ups Due Today" },
            { id: "followupsMissed", label: "Follow-ups Missed" },
            { id: "customersWithoutFollowup", label: "Customers Without Follow-up" },
            { id: "longestIdleLead", label: "Longest Idle Lead" },
        ],
    },
];

const currencies = [
    { code: "USD", symbol: "$", name: "US Dollar" },
    { code: "EUR", symbol: "€", name: "Euro" },
    { code: "GBP", symbol: "£", name: "British Pound" },
    { code: "INR", symbol: "₹", name: "Indian Rupee" },
    { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
    { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

const chartList = [
    { id: "revenueTrend", label: "Revenue Trend" },
    { id: "pipelineFunnel", label: "Pipeline Funnel" },
    { id: "customerGrowth", label: "Customer Growth" },
    { id: "wonLostTrend", label: "Won vs Lost Trend" },
    { id: "revenueForecast", label: "Revenue Forecast" },
    { id: "stageConversion", label: "Stage Conversion" },
    { id: "revenueByIndustry", label: "Revenue by Industry" },
    { id: "revenueByPriority", label: "Revenue by Priority" },
    { id: "aiLeadDistribution", label: "AI Lead Distribution" },
    { id: "recentActivity", label: "Recent Activity" },
    { id: "upcomingTasks", label: "Upcoming Tasks" },
    { id: "activityHeatmap", label: "Activity Heatmap" },
    { id: "customerDistribution", label: "Customer Distribution" },
    { id: "revenueByStage", label: "Revenue by Stage" },
    { id: "taskCompletion", label: "Task Completion" },
    { id: "leadSources", label: "Lead Sources" },
    { id: "conversionFunnel", label: "Conversion Funnel" },
    { id: "taskStatusDistribution", label: "Task Status" },
    { id: "revenueBySource", label: "Revenue by Source" },
];

function SectionCard({ title, icon, children, description }) {
    return (
        <Card elevation={0} sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: description ? 0.5 : 2 }}>
                    {icon && (
                        <Box sx={{ color: "primary.main" }}>{icon}</Box>
                    )}
                    <Typography variant="h6" fontWeight={700}>{title}</Typography>
                </Stack>
                {description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {description}
                    </Typography>
                )}
                {children}
            </CardContent>
        </Card>
    );
}

function SettingsPage() {
    const { addToast } = useToast();
    const { settings: contextSettings, updateSettings, loading: settingsLoading } = useSettings();
    const { mode, setMode } = useThemeMode();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [passwordData, setPasswordData] = useState({ current: "", new: "", confirm: "" });
    const [passwordError, setPasswordError] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);

    const isDemoUser = (() => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return false;
            const payload = JSON.parse(atob(token.split(".")[1]));
            return payload.sub === "demo";
        } catch {
            return false;
        }
    })();

    const handleSave = async () => {
        setSaving(true);
        setMessage({ type: "", text: "" });
        try {
            await updateSettings(contextSettings);
            setMode(contextSettings.theme);
            setMessage({ type: "success", text: "Settings saved successfully." });
            addToast("Settings saved successfully.", { severity: "success" });
        } catch (error) {
            const detail = error.response?.data?.detail || error.message || "Failed to save settings.";
            setMessage({ type: "error", text: detail });
            addToast(detail, { severity: "error" });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async () => {
        setPasswordError("");
        if (passwordData.new !== passwordData.confirm) {
            setPasswordError("New passwords do not match.");
            return;
        }
        if (passwordData.new.length < 6) {
            setPasswordError("Password must be at least 6 characters.");
            return;
        }
        try {
            await settingsApi.changePassword({
                current_password: passwordData.current,
                new_password: passwordData.new,
            });
            setMessage({ type: "success", text: "Password changed successfully." });
            addToast("Password changed successfully.", { severity: "success" });
            setPasswordData({ current: "", new: "", confirm: "" });
        } catch (error) {
            const detail = error.response?.data?.detail || error.message || "Failed to change password.";
            setPasswordError(detail);
            addToast(detail, { severity: "error" });
        }
    };

    const toggleKpi = (kpiId) => {
        const newVisibleKpis = contextSettings.visible_kpis.includes(kpiId)
            ? contextSettings.visible_kpis.filter((id) => id !== kpiId)
            : [...contextSettings.visible_kpis, kpiId];
        updateSettings({ ...contextSettings, visible_kpis: newVisibleKpis });
    };

    const themeOptions = [
        { value: "light", label: "Light", icon: <LightModeIcon /> },
        { value: "dark", label: "Dark", icon: <DarkModeIcon /> },
        { value: "system", label: "System", icon: <SystemThemeIcon /> },
    ];

    if (settingsLoading) {
        return (
            <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
                <Sidebar />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Navbar onSearchClick={() => setSearchOpen(true)} />
                    <Container maxWidth="md" sx={{ py: 4, textAlign: "center" }}>
                        <Typography color="text.secondary">Loading settings...</Typography>
                    </Container>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar onSearchClick={() => setSearchOpen(true)} />
                <Container maxWidth="md" sx={{ py: 4 }}>
                    <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>
                        Settings
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                        Customize your SalesMind AI experience.
                    </Typography>

                    <Fade in>
                        <Stack spacing={3}>
                            {message.text && (
                                <Card
                                    elevation={0}
                                    sx={{
                                        border: "1px solid",
                                        borderColor: message.type === "success" ? "success.main" : "error.main",
                                        borderRadius: 3,
                                        bgcolor: message.type === "success" ? "success.lighter" : "error.lighter",
                                    }}
                                >
                                    <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <CheckCircleIcon color={message.type === "success" ? "success" : "error"} fontSize="small" />
                                            <Typography variant="body2" fontWeight={600}>{message.text}</Typography>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            )}

                            <SectionCard title="Appearance" icon={<PaletteIcon />} description="Choose your preferred color scheme.">
                                <RadioGroup
                                    row
                                    value={contextSettings.theme}
                                    onChange={(e) => {
                                        setMode(e.target.value);
                                        updateSettings({ ...contextSettings, theme: e.target.value });
                                    }}
                                >
                                    <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
                                        {themeOptions.map((option) => (
                                            <Paper
                                                key={option.value}
                                                variant="outlined"
                                                onClick={() => {
                                                    setMode(option.value);
                                                    updateSettings({ ...contextSettings, theme: option.value });
                                                }}
                                                sx={{
                                                    p: 2,
                                                    px: 3,
                                                    cursor: "pointer",
                                                    textAlign: "center",
                                                    borderRadius: 2,
                                                    border: (theme) => `2px solid ${contextSettings.theme === option.value ? theme.palette.primary.main : theme.palette.divider}`,
                                                    bgcolor: contextSettings.theme === option.value ? "action.selected" : "background.paper",
                                                    transition: "all 0.15s ease",
                                                    "&:hover": { borderColor: "primary.main" },
                                                }}
                                            >
                                                <Box sx={{ color: contextSettings.theme === option.value ? "primary.main" : "text.secondary", mb: 0.5 }}>
                                                    {option.icon}
                                                </Box>
                                                <Typography variant="body2" fontWeight={600}>{option.label}</Typography>
                                            </Paper>
                                        ))}
                                    </Stack>
                                </RadioGroup>
                            </SectionCard>

                            <SectionCard title="Dashboard KPIs" icon={<KpiIcon />} description="Choose which KPIs appear on your dashboard.">
                                {kpiGroups.map((group) => (
                                    <Box key={group.category} sx={{ mb: 2 }}>
                                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                            {group.icon && <Box sx={{ color: "primary.main", display: "flex" }}>{group.icon}</Box>}
                                            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                                                {group.category}
                                            </Typography>
                                        </Stack>
                                        <Grid container spacing={1}>
                                            {group.items.map((kpi) => {
                                                const active = contextSettings.visible_kpis.includes(kpi.id);
                                                return (
                                                    <Grid size={{ xs: 12, sm: 6 }} key={kpi.id}>
                                                        <Paper
                                                            variant="outlined"
                                                            onClick={() => toggleKpi(kpi.id)}
                                                            sx={{
                                                                p: 1.25,
                                                                cursor: "pointer",
                                                                borderRadius: 2,
                                                                bgcolor: active ? "primary.lighter" : "background.paper",
                                                                border: (theme) => `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
                                                                transition: "all 0.15s ease",
                                                                "&:hover": { borderColor: "primary.main" },
                                                            }}
                                                        >
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <CheckCircleIcon
                                                                    color={active ? "primary" : "disabled"}
                                                                    sx={{ fontSize: 20 }}
                                                                />
                                                                <Typography variant="body2" fontWeight={active ? 600 : 400}>
                                                                    {kpi.label}
                                                                </Typography>
                                                            </Stack>
                                                        </Paper>
                                                    </Grid>
                                                );
                                            })}
                                        </Grid>
                                    </Box>
                                ))}
                            </SectionCard>

                            <SectionCard title="Dashboard Charts" icon={<ChartIcon />} description="Choose which charts appear on your dashboard.">
                                <Grid container spacing={1}>
                                    {chartList.map((chart) => {
                                        const active = contextSettings.visible_charts.includes(chart.id);
                                        return (
                                            <Grid size={{ xs: 12, sm: 6 }} key={chart.id}>
                                                <Paper
                                                    variant="outlined"
                                                    onClick={() => {
                                                        const newVisibleCharts = active
                                                            ? contextSettings.visible_charts.filter((id) => id !== chart.id)
                                                            : [...contextSettings.visible_charts, chart.id];
                                                        updateSettings({ ...contextSettings, visible_charts: newVisibleCharts });
                                                    }}
                                                    sx={{
                                                        p: 1.25,
                                                        cursor: "pointer",
                                                        borderRadius: 2,
                                                        bgcolor: active ? "primary.lighter" : "background.paper",
                                                        border: (theme) => `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
                                                        transition: "all 0.15s ease",
                                                        "&:hover": { borderColor: "primary.main" },
                                                    }}
                                                >
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <CheckCircleIcon color={active ? "primary" : "disabled"} sx={{ fontSize: 20 }} />
                                                        <Typography variant="body2" fontWeight={active ? 600 : 400}>
                                                            {chart.label}
                                                        </Typography>
                                                    </Stack>
                                                </Paper>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </SectionCard>

                            <SectionCard title="Tasks" icon={<TaskIcon />} description="Set your preferred default view for the tasks page.">
                                <RadioGroup
                                    row
                                    value={contextSettings.default_task_view}
                                    onChange={(e) => updateSettings({ ...contextSettings, default_task_view: e.target.value })}
                                >
                                    <Stack direction="row" spacing={1.5}>
                                        {[
                                            { value: "list", label: "List View" },
                                            { value: "month", label: "Calendar View" },
                                        ].map((option) => (
                                            <Paper
                                                key={option.value}
                                                variant="outlined"
                                                onClick={() => updateSettings({ ...contextSettings, default_task_view: option.value })}
                                                sx={{
                                                    p: 1.5,
                                                    px: 3,
                                                    cursor: "pointer",
                                                    textAlign: "center",
                                                    borderRadius: 2,
                                                    border: (theme) => `2px solid ${contextSettings.default_task_view === option.value ? theme.palette.primary.main : theme.palette.divider}`,
                                                    bgcolor: contextSettings.default_task_view === option.value ? "primary.lighter" : "background.paper",
                                                    transition: "all 0.15s ease",
                                                    "&:hover": { borderColor: "primary.main" },
                                                }}
                                            >
                                                <Typography variant="body2" fontWeight={600}>{option.label}</Typography>
                                            </Paper>
                                        ))}
                                    </Stack>
                                </RadioGroup>
                            </SectionCard>

                            <SectionCard title="AI Settings" icon={<AiIcon />} description="Control AI-powered features and choose your provider.">
                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    sx={{ py: 1 }}
                                >
                                    <Box>
                                        <Typography fontWeight={600}>Enable AI features</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Allow AI to analyze your CRM data and generate insights
                                        </Typography>
                                    </Box>
                                    <Switch
                                        checked={contextSettings.ai_enabled}
                                        onChange={(e) => updateSettings({ ...contextSettings, ai_enabled: e.target.checked })}
                                    />
                                </Stack>
                                {contextSettings.ai_enabled && (
                                    <Box sx={{ mt: 2 }}>
                                        <Typography fontWeight={600} sx={{ mb: 1 }}>AI Provider</Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                                            Select your primary provider. If it fails, requests automatically fall back to the next available one.
                                        </Typography>
                                        <TextField
                                            select
                                            fullWidth
                                            size="small"
                                            label="Provider"
                                            value={contextSettings.ai_provider || "auto"}
                                            onChange={(e) => updateSettings({ ...contextSettings, ai_provider: e.target.value })}
                                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 }, maxWidth: 400 }}
                                        >
                                            {[
                                                { value: "auto", label: "Auto (recommended)" },
                                                { value: "groq", label: "Groq" },
                                                { value: "openrouter", label: "OpenRouter" },
                                                { value: "cerebras", label: "Cerebras" },
                                                { value: "gemini", label: "Gemini" },
                                            ].map((option) => (
                                                <MenuItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Box>
                                )}
                            </SectionCard>

                            <SectionCard title="Currency" icon={<CurrencyIcon />} description="Set your default currency for revenue display.">
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    label="Default currency"
                                    value={contextSettings.currency}
                                    onChange={(e) => updateSettings({ ...contextSettings, currency: e.target.value })}
                                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 }, maxWidth: 400 }}
                                >
                                    {currencies.map((currency) => (
                                        <MenuItem key={currency.code} value={currency.code}>
                                            {currency.symbol} {currency.name} ({currency.code})
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </SectionCard>

                            {isDemoUser ? (
                                <SectionCard title="Change Password" icon={<LockIcon />} description="Update your account password.">
                                    <Typography variant="body2" color="text.secondary">
                                        The demo account password cannot be changed.
                                    </Typography>
                                </SectionCard>
                            ) : (
                                <SectionCard title="Change Password" icon={<LockIcon />} description="Update your account password.">
                                    <Stack spacing={2} sx={{ maxWidth: 400 }}>
                                        <TextField
                                            label="Current password"
                                            type="password"
                                            size="small"
                                            fullWidth
                                            value={passwordData.current}
                                            onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                        />
                                        <TextField
                                            label="New password"
                                            type="password"
                                            size="small"
                                            fullWidth
                                            value={passwordData.new}
                                            onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                        />
                                        <TextField
                                            label="Confirm new password"
                                            type="password"
                                            size="small"
                                            fullWidth
                                            value={passwordData.confirm}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                        />
                                        {passwordError && (
                                            <Typography color="error" variant="body2">{passwordError}</Typography>
                                        )}
                                        <Button
                                            variant="contained"
                                            size="small"
                                            onClick={handlePasswordChange}
                                            disabled={!passwordData.current || !passwordData.new}
                                            sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, alignSelf: "flex-start" }}
                                        >
                                            Update Password
                                        </Button>
                                    </Stack>
                                </SectionCard>
                            )}

                            <Box sx={{ display: "flex", justifyContent: "flex-end", pt: 1 }}>
                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={handleSave}
                                    disabled={saving}
                                    sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, px: 4 }}
                                >
                                    {saving ? "Saving..." : "Save Settings"}
                                </Button>
                            </Box>
                        </Stack>
                    </Fade>
                </Container>
                <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
            </Box>
        </Box>
    );
}

export default SettingsPage;
