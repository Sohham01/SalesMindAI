import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddTaskIcon from "@mui/icons-material/AddTask";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import api from "../services/api";
import { useToast } from "../contexts/ToastContext";

const urgencyColor = { critical: "error", high: "warning", medium: "info", low: "default" };

function FollowUpSuggestions() {
    const { addToast } = useToast();
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(null);

    const load = async () => {
        try {
            setLoading(true);
            const response = await api.get("/ai/follow-up-suggestions");
            setSuggestions(response.data);
        } catch {
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const createTask = async (suggestion) => {
        setCreating(suggestion.customer_id);
        try {
            const now = new Date();
            const dueDate = new Date(now);
            dueDate.setDate(dueDate.getDate() + (suggestion.urgency === "critical" ? 0 : suggestion.urgency === "high" ? 2 : 5));
            dueDate.setHours(10, 0, 0, 0);

            await api.post("/tasks/", {
                title: suggestion.suggested_task,
                description: suggestion.message,
                task_type: suggestion.suggested_type,
                due_date: dueDate.toISOString(),
                customer_id: suggestion.customer_id,
            });
            addToast(`Task created for ${suggestion.customer_name}.`, { severity: "success" });
            setSuggestions((prev) => prev.filter((s) => s.customer_id !== suggestion.customer_id));
        } catch {
            addToast("Failed to create task.", { severity: "error" });
        } finally {
            setCreating(null);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress size={28} />
            </Box>
        );
    }

    if (suggestions.length === 0) {
        return (
            <Box sx={{ textAlign: "center", py: 4 }}>
                <InfoOutlinedIcon sx={{ fontSize: 36, color: "text.disabled", mb: 1 }} />
                <Typography color="text.secondary" fontWeight={500}>All caught up. No follow-ups needed right now.</Typography>
            </Box>
        );
    }

    return (
        <Stack spacing={1.5}>
            {suggestions.map((s) => (
                <Card
                    key={s.customer_id}
                    variant="outlined"
                    sx={{
                        borderRadius: 2,
                        borderLeft: (theme) => `4px solid ${theme.palette[urgencyColor[s.urgency]]?.main || theme.palette.divider}`,
                        transition: "all 0.15s ease",
                        "&:hover": { boxShadow: (theme) => theme.shadows[2] },
                    }}
                >
                    <CardContent sx={{ py: 2, "&:last-child": { pb: 2 }, px: 2.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }} flexWrap="wrap" useFlexGap>
                                    <Typography variant="subtitle2" fontWeight={700} noWrap>{s.customer_name}</Typography>
                                    {s.company && <Typography variant="caption" color="text.secondary">{s.company}</Typography>}
                                    <Chip
                                        label={s.urgency}
                                        size="small"
                                        color={urgencyColor[s.urgency]}
                                        icon={s.urgency === "critical" ? <WarningAmberIcon /> : <AccessTimeIcon />}
                                        sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600, "& .MuiChip-icon": { fontSize: 14 } }}
                                    />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{s.message}</Typography>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <Chip label={s.stage} size="small" variant="outlined" sx={{ height: 20, fontSize: "0.65rem" }} />
                                    <Typography variant="caption" color="text.disabled">{s.days_inactive}d inactive</Typography>
                                </Stack>
                            </Box>
                            <Tooltip title="Create follow-up task" arrow>
                                <IconButton
                                    color="primary"
                                    size="small"
                                    disabled={creating === s.customer_id}
                                    onClick={() => createTask(s)}
                                    sx={{
                                        bgcolor: "primary.main",
                                        color: "white",
                                        width: 36,
                                        height: 36,
                                        "&:hover": { bgcolor: "primary.dark" },
                                    }}
                                >
                                    {creating === s.customer_id ? <CircularProgress size={18} color="inherit" /> : <AddTaskIcon fontSize="small" />}
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </CardContent>
                </Card>
            ))}
            <Button
                size="small"
                startIcon={<AutorenewIcon />}
                onClick={load}
                sx={{ textTransform: "none", fontWeight: 600, alignSelf: "flex-start" }}
            >
                Refresh suggestions
            </Button>
        </Stack>
    );
}

export default FollowUpSuggestions;
