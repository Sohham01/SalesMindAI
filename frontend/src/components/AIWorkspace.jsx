import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Fade,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SendIcon from "@mui/icons-material/Send";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import api from "../services/api";
import { useSettings } from "../contexts/SettingsContext";

function AIWorkspace() {
    const { settings } = useSettings();
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState("");
    const [error, setError] = useState("");

    if (!settings.ai_enabled) {
        return (
            <Card elevation={0} sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                        <Box
                            sx={{
                                width: 36,
                                height: 36,
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <AutoAwesomeIcon color="disabled" sx={{ fontSize: 20 }} />
                        </Box>
                        <Typography variant="h6" fontWeight={700}>SalesMind AI</Typography>
                    </Stack>
                    <Alert severity="info" variant="outlined" sx={{ borderRadius: 2 }}>
                        AI features are currently disabled. Enable them in Settings to use AI-powered insights.
                    </Alert>
                </CardContent>
            </Card>
        );
    }

    const requestAi = async (action, request) => {
        setLoading(action);
        setError("");
        try {
            return await request();
        } catch (requestError) {
            setError(requestError.response?.data?.detail || "AI could not complete this request. Please try again.");
            return null;
        } finally {
            setLoading("");
        }
    };

    const askAssistant = async () => {
        if (!question.trim()) return;
        const response = await requestAi("assistant", () => api.post("/ai/assistant", { question: question.trim() }));
        if (response) setAnswer(response.data.answer);
    };

    const loadInsights = async () => {
        const response = await requestAi("insights", () => api.post("/ai/insights"));
        if (response) setInsights(response.data.insights);
    };

    return (
        <Card elevation={0} sx={{ border: (theme) => `1px solid ${theme.palette.divider}`, borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            background: (theme) => `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                        }}
                    >
                        <AutoAwesomeIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>SalesMind AI</Typography>
                    </Box>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    Ask questions about your CRM data or generate focused sales insights.
                </Typography>

                {error && (
                    <Fade in>
                        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError("")}>{error}</Alert>
                    </Fade>
                )}

                <Box
                    sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        border: (theme) => `1px solid ${theme.palette.divider}`,
                        mb: 2,
                    }}
                >
                    <Stack direction="row" spacing={1} alignItems="flex-end">
                        <TextField
                            fullWidth
                            size="small"
                            multiline
                            maxRows={3}
                            value={question}
                            onChange={(event) => setQuestion(event.target.value)}
                            placeholder="e.g. Show overdue tasks or which leads need follow-up?"
                            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); askAssistant(); } }}
                            slotProps={{ input: { sx: { bgcolor: "background.paper", borderRadius: 1.5 } } }}
                        />
                        <Button
                            variant="contained"
                            disabled={loading === "assistant" || !question.trim()}
                            onClick={askAssistant}
                            sx={{ minWidth: 44, height: 40, borderRadius: 1.5 }}
                        >
                            {loading === "assistant" ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                        </Button>
                    </Stack>
                </Box>

                {answer && (
                    <Fade in>
                        <Box sx={{ p: 2.5, bgcolor: "background.paper", borderRadius: 2, border: (theme) => `1px solid ${theme.palette.divider}`, mb: 2 }}>
                            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{answer}</Typography>
                        </Box>
                    </Fade>
                )}

                <Button
                    size="small"
                    variant="outlined"
                    startIcon={loading === "insights" ? <CircularProgress size={14} /> : <LightbulbIcon />}
                    disabled={loading === "insights"}
                    onClick={loadInsights}
                    sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                >
                    {loading === "insights" ? "Analyzing..." : "Generate sales insights"}
                </Button>

                {insights.length > 0 && (
                    <Fade in>
                        <Stack spacing={1.5} sx={{ mt: 2 }}>
                            {insights.map((insight) => (
                                <Box
                                    key={`${insight.title}-${insight.detail}`}
                                    sx={{
                                        p: 2,
                                        borderLeft: 3,
                                        borderColor: insight.priority === "high" ? "error.main" : insight.priority === "medium" ? "warning.main" : "success.main",
                                        bgcolor: "action.hover",
                                        borderRadius: "0 8px 8px 0",
                                    }}
                                >
                                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                                        <Typography variant="body2" fontWeight={700}>{insight.title}</Typography>
                                        <Chip
                                            size="small"
                                            label={insight.priority}
                                            color={insight.priority === "high" ? "error" : insight.priority === "medium" ? "warning" : "success"}
                                            sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                                        />
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary">{insight.detail}</Typography>
                                </Box>
                            ))}
                        </Stack>
                    </Fade>
                )}
            </CardContent>
        </Card>
    );
}

export default AIWorkspace;
