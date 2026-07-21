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
} from "@mui/material";
import {
    DarkMode as DarkModeIcon,
    LightMode as LightModeIcon,
    SettingsBrightness as SystemThemeIcon,
    CheckCircle as CheckCircleIcon,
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

function SettingsPage() {
    const { addToast } = useToast();
    const { settings: contextSettings, updateSettings, loading: settingsLoading } = useSettings();
    const { mode, setMode } = useThemeMode();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [passwordData, setPasswordData] = useState({
        current: "",
        new: "",
        confirm: "",
    });
    const [passwordError, setPasswordError] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);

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
                    <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
                        Settings
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 4 }}>
                        Customize your SalesMind AI experience.
                    </Typography>

                    {message.text && (
                        <Card
                            sx={{
                                mb: 3,
                                borderLeft: 4,
                                borderColor: message.type === "success" ? "success.main" : "error.main",
                            }}
                        >
                            <CardContent>
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <CheckCircleIcon
                                        color={message.type === "success" ? "success" : "error"}
                                    />
                                    <Typography>{message.text}</Typography>
                                </Stack>
                            </CardContent>
                        </Card>
                    )}

                    <Stack spacing={3}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    Theme
                                </Typography>
                                <RadioGroup
                                    row
                                    value={contextSettings.theme}
                                    onChange={(e) => {
                                        setMode(e.target.value);
                                        updateSettings({ ...contextSettings, theme: e.target.value });
                                    }}
                                >
                                    {themeOptions.map((option) => (
                                        <FormControlLabel
                                            key={option.value}
                                            value={option.value}
                                            control={<Radio />}
                                            label={
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    {option.icon}
                                                    {option.label}
                                                </Stack>
                                            }
                                        />
                                    ))}
                                </RadioGroup>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    Dashboard KPIs
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Choose which KPIs appear on your dashboard.
                                </Typography>
                                {kpiGroups.map((group) => (
                                    <Box key={group.category} sx={{ mb: 2 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, color: "primary.main" }}>
                                            {group.category}
                                        </Typography>
                                        <Grid container spacing={1}>
                                            {group.items.map((kpi) => (
                                                <Grid size={{ xs: 12, sm: 6 }} key={kpi.id}>
                                                    <Paper
                                                        variant="outlined"
                                                        sx={{
                                                            p: 1.5,
                                                            cursor: "pointer",
                                                            bgcolor: contextSettings.visible_kpis.includes(kpi.id)
                                                                ? "action.selected"
                                                                : "background.paper",
                                                            borderColor: contextSettings.visible_kpis.includes(kpi.id)
                                                                ? "primary.main"
                                                                : "divider",
                                                            "&:hover": { bgcolor: "action.hover" },
                                                        }}
                                                        onClick={() => toggleKpi(kpi.id)}
                                                    >
                                                        <Stack direction="row" spacing={1} alignItems="center">
                                                            <CheckCircleIcon
                                                                color={
                                                                    contextSettings.visible_kpis.includes(kpi.id)
                                                                        ? "primary"
                                                                        : "disabled"
                                                                }
                                                            />
                                                            <Typography>{kpi.label}</Typography>
                                                        </Stack>
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </Box>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    Tasks
                                </Typography>
                                <FormControl>
                                    <FormLabel>Default task view</FormLabel>
                                    <RadioGroup
                                        row
                                        value={contextSettings.default_task_view}
                                        onChange={(e) =>
                                            updateSettings({ ...contextSettings, default_task_view: e.target.value })
                                        }
                                    >
                                        <FormControlLabel
                                            value="list"
                                            control={<Radio />}
                                            label="List"
                                        />
                                        <FormControlLabel
                                            value="month"
                                            control={<Radio />}
                                            label="Calendar"
                                        />
                                    </RadioGroup>
                                </FormControl>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    AI Settings
                                </Typography>
                                <Stack spacing={2}>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Box>
                                            <Typography>Enable AI features</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Allow AI to analyze your CRM data
                                            </Typography>
                                        </Box>
                                        <Switch
                                            checked={contextSettings.ai_enabled}
                                            onChange={(e) =>
                                                updateSettings({ ...contextSettings, ai_enabled: e.target.checked })
                                            }
                                        />
                                    </Stack>
                                </Stack>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    Currency
                                </Typography>
                                <TextField
                                    select
                                    fullWidth
                                    label="Default currency"
                                    value={contextSettings.currency}
                                    onChange={(e) =>
                                        updateSettings({ ...contextSettings, currency: e.target.value })
                                    }
                                >
                                    {currencies.map((currency) => (
                                        <MenuItem key={currency.code} value={currency.code}>
                                            {currency.symbol} {currency.name} ({currency.code})
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                                    Change Password
                                </Typography>
                                <Stack spacing={2}>
                                    <TextField
                                        label="Current password"
                                        type="password"
                                        value={passwordData.current}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                current: e.target.value,
                                            })
                                        }
                                    />
                                    <TextField
                                        label="New password"
                                        type="password"
                                        value={passwordData.new}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                new: e.target.value,
                                            })
                                        }
                                    />
                                    <TextField
                                        label="Confirm new password"
                                        type="password"
                                        value={passwordData.confirm}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                confirm: e.target.value,
                                            })
                                        }
                                    />
                                    {passwordError && (
                                        <Typography color="error" variant="body2">
                                            {passwordError}
                                        </Typography>
                                    )}
                                    <Button
                                        variant="contained"
                                        onClick={handlePasswordChange}
                                        disabled={!passwordData.current || !passwordData.new}
                                    >
                                        Change Password
                                    </Button>
                                </Stack>
                            </CardContent>
                        </Card>

                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                            <Button
                                variant="contained"
                                size="large"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Settings"}
                            </Button>
                        </Box>
                    </Stack>
                </Container>
                <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
            </Box>
        </Box>
    );
}

export default SettingsPage;
