import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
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
            <Card><CardContent>
                <Stack direction="row" spacing={1} alignItems="center"><AutoAwesomeIcon color="secondary" /><Typography variant="h6" fontWeight={700}>SalesMind AI</Typography></Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>AI features are currently disabled. Enable them in Settings to use AI-powered insights and assistance.</Typography>
            </CardContent></Card>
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
        <Card><CardContent>
            <Stack direction="row" spacing={1} alignItems="center"><AutoAwesomeIcon color="secondary" /><Typography variant="h6" fontWeight={700}>SalesMind AI</Typography></Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Ask questions about your CRM data or generate focused sales insights.</Typography>
            <Alert severity="info" icon={false} sx={{ mt: 1.5, py: 0 }}>AI answers use only your CRM data. Verify recommendations before taking action.</Alert>
            {error && <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError("")}>{error}</Alert>}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mt: 2 }}>
                <TextField fullWidth size="small" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="e.g. Show overdue tasks or which leads need follow-up?" onKeyDown={(event) => { if (event.key === "Enter") askAssistant(); }} />
                <Button variant="contained" disabled={loading === "assistant" || !question.trim()} onClick={askAssistant}>{loading === "assistant" ? "Thinking..." : "Ask AI"}</Button>
            </Stack>
            {answer && <Box sx={{ mt: 2, p: 2, bgcolor: "action.hover", borderRadius: 2 }}><Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{answer}</Typography></Box>}
            <Button size="small" variant="outlined" sx={{ mt: 2 }} disabled={loading === "insights"} onClick={loadInsights}>{loading === "insights" ? "Analyzing..." : "Generate sales insights"}</Button>
            {insights.length > 0 && <Stack spacing={1} sx={{ mt: 2 }}>{insights.map((insight) => <Box key={`${insight.title}-${insight.detail}`} sx={{ p: 1.5, borderLeft: 3, borderColor: insight.priority === "high" ? "error.main" : insight.priority === "medium" ? "warning.main" : "success.main", bgcolor: "action.hover" }}><Stack direction="row" justifyContent="space-between" spacing={1}><Typography fontWeight={700}>{insight.title}</Typography><Chip size="small" label={insight.priority} /></Stack><Typography variant="body2" color="text.secondary">{insight.detail}</Typography></Box>)}</Stack>}
        </CardContent></Card>
    );
}

export default AIWorkspace;
