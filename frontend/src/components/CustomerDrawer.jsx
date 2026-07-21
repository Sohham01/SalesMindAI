import { useEffect, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import NavigationIcon from "@mui/icons-material/Navigation";
import SummarizeIcon from "@mui/icons-material/Summarize";
import MailIcon from "@mui/icons-material/Mail";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import TaskDialog from "./TaskDialog";
import api from "../services/api";

const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

function CustomerDrawer({ customer, onClose, onEdit }) {
    const [tab, setTab] = useState(0);
    const [tasks, setTasks] = useState([]);
    const [notes, setNotes] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState("");
    const [taskDialogOpen, setTaskDialogOpen] = useState(false);
    const [aiLoading, setAiLoading] = useState("");
    const [aiError, setAiError] = useState("");
    const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, content: "" });
    const [notice, setNotice] = useState("");

    const [leadScore, setLeadScore] = useState(null);
    const [customerHealth, setCustomerHealth] = useState(null);
    const [nextAction, setNextAction] = useState(null);
    const [emailDraft, setEmailDraft] = useState(null);
    const [meetingSummary, setMeetingSummary] = useState(null);
    const [assistantAnswer, setAssistantAnswer] = useState("");
    const [assistantQuestion, setAssistantQuestion] = useState("");

    const loadDetails = async () => {
        if (!customer) return;
        setLoading(true);
        try {
            const [tasksResponse, notesResponse, activityResponse] = await Promise.all([
                api.get(`/tasks?customer_id=${customer.id}`),
                api.get(`/notes/customer/${customer.id}`),
                api.get(`/activity-logs/customer/${customer.id}`),
            ]);
            setTasks(tasksResponse.data);
            setNotes(notesResponse.data);
            setActivities(activityResponse.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!customer) return;
        const timer = window.setTimeout(() => {
            setLoading(true);
            Promise.all([
                api.get(`/tasks?customer_id=${customer.id}`),
                api.get(`/notes/customer/${customer.id}`),
                api.get(`/activity-logs/customer/${customer.id}`),
            ]).then(([tasksResponse, notesResponse, activityResponse]) => {
                setTasks(tasksResponse.data);
                setNotes(notesResponse.data);
                setActivities(activityResponse.data);
            }).finally(() => setLoading(false));
        }, 0);
        return () => window.clearTimeout(timer);
    }, [customer]);

    const resetAi = () => {
        setNotice("");
        setLeadScore(null);
        setCustomerHealth(null);
        setNextAction(null);
        setEmailDraft(null);
        setMeetingSummary(null);
        setAssistantAnswer("");
        setAssistantQuestion("");
    };

    useEffect(() => {
        resetAi();
    }, [customer?.id]);

    const createTask = async (data) => {
        await api.post("/tasks/", data);
        setTaskDialogOpen(false);
        loadDetails();
    };

    const toggleTask = async (task) => {
        await api.put(`/tasks/${task.id}`, { ...task, status: task.status === "Completed" ? "Pending" : "Completed" });
        loadDetails();
    };

    const addNote = async () => {
        if (!note.trim()) return;
        await api.post("/notes/", { content: note.trim(), customer_id: customer.id });
        setNote("");
        loadDetails();
    };

    const removeNote = async () => {
        await api.delete(`/notes/${deleteDialog.id}`);
        setDeleteDialog({ open: false, id: null, content: "" });
        loadDetails();
        setNotice("Note deleted successfully.");
    };

    const runAi = async (action, request) => {
        setAiLoading(action);
        setAiError("");
        try {
            return await request();
        } catch (error) {
            setAiError(error.response?.data?.detail || "AI could not complete this request. Please try again.");
            return null;
        } finally {
            setAiLoading("");
        }
    };

    const scoreLead = async () => {
        const response = await runAi("score", () => api.post(`/ai/customers/${customer.id}/lead-score`));
        if (response) setLeadScore(response.data);
    };

    const loadHealth = async () => {
        const response = await runAi("health", () => api.post(`/ai/customers/${customer.id}/health`));
        if (response) setCustomerHealth(response.data);
    };

    const loadNextAction = async () => {
        const response = await runAi("next", () => api.post(`/ai/customers/${customer.id}/next-action`));
        if (response) setNextAction(response.data);
    };

    const generateEmail = async () => {
        const response = await runAi("email", () => api.post(`/ai/customers/${customer.id}/follow-up-email`, { tone: "professional", goal: "Move the sales conversation forward with a clear next step" }));
        if (response) setEmailDraft(response.data);
    };

    const summarizeNotes = async () => {
        const combinedNotes = notes.map((item) => item.content).join("\n\n");
        const response = await runAi("summary", () => api.post(`/ai/customers/${customer.id}/meeting-summary`, { meeting_notes: combinedNotes }));
        if (response) setMeetingSummary(response.data);
    };

    const askAssistant = async () => {
        if (!assistantQuestion.trim()) return;
        const response = await runAi("assistant", () => api.post(`/ai/customers/${customer.id}/assistant`, { question: assistantQuestion.trim() }));
        if (response) setAssistantAnswer(response.data.answer);
    };

    const emailText = emailDraft ? `Subject: ${emailDraft.subject}\n\n${emailDraft.body}` : "";
    const summaryText = meetingSummary ? `AI meeting summary\n\n${meetingSummary.summary}\n\nKey points:\n${meetingSummary.key_points.map((item) => `• ${item}`).join("\n")}\n\nAction items:\n${meetingSummary.action_items.map((item) => `• ${item}`).join("\n")}` : "";

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(emailText);
            setNotice("Email copied to your clipboard.");
        } catch {
            setAiError("Your browser could not copy the email. Please select and copy it manually.");
        }
    };

    const saveAsNote = async (content, successMessage) => {
        const response = await runAi("save", () => api.post("/notes/", { content, customer_id: customer.id }));
        if (response) {
            setNotice(successMessage);
            loadDetails();
        }
    };

    const createActionTasks = async () => {
        if (!meetingSummary?.action_items.length) return;
        const response = await runAi("tasks", () => Promise.all(meetingSummary.action_items.map((title) => api.post("/tasks/", {
            title,
            description: "Created from AI meeting summary.",
            task_type: "Todo",
            customer_id: customer.id,
        }))));
        if (response) {
            setNotice(`${meetingSummary.action_items.length} follow-up task${meetingSummary.action_items.length === 1 ? "" : "s"} created.`);
            loadDetails();
        }
    };

    const detailItems = [
        ["Company", customer?.company], ["Email", customer?.email], ["Phone", customer?.phone],
        ["City", customer?.city], ["Industry", customer?.industry], ["Lead source", customer?.source],
    ];

    const renderAiSection = (title, icon, children) => (
        <Card sx={{ mb: 2 }} variant="outlined">
            <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    {icon}
                    <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
                </Stack>
                {children}
            </CardContent>
        </Card>
    );

    return (
        <Drawer anchor="right" open={Boolean(customer)} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 640 } } }}>
            {customer && (
                <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                    <Box sx={{ p: 3, pb: 2 }}>
                        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Avatar sx={{ bgcolor: "primary.main", width: 52, height: 52 }}>{customer.name.charAt(0).toUpperCase()}</Avatar>
                                <Box>
                                    <Typography variant="h5" fontWeight={700}>{customer.name}</Typography>
                                    <Typography color="text.secondary">{customer.company || "Independent contact"}</Typography>
                                </Box>
                            </Stack>
                            <IconButton onClick={onClose} aria-label="Close customer details"><CloseIcon /></IconButton>
                        </Stack>
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                            <Chip label={customer.lead_status || "New"} color="primary" size="small" />
                            {customer.priority && <Chip label={`${customer.priority} priority`} variant="outlined" size="small" />}
                            <Button size="small" onClick={() => onEdit(customer)}>Edit customer</Button>
                        </Stack>
                    </Box>
                    <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth">
                        <Tab label="Overview" />
                        <Tab label={`Tasks (${tasks.length})`} />
                        <Tab label={`Notes (${notes.length})`} />
                        <Tab label="Activity" />
                        <Tab label="AI Insights" />
                    </Tabs>
                    <Divider />
                    <Box sx={{ p: 3, overflowY: "auto", flexGrow: 1 }}>
                        {loading ? <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box> : <>
                            {aiError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setAiError("")}>{aiError}</Alert>}
                            {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
                            {tab === 0 && <>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>CONTACT DETAILS</Typography>
                                <List disablePadding>
                                    {detailItems.map(([label, value]) => <ListItem key={label} disableGutters divider><ListItemText primary={label} secondary={value || "Not added"} /></ListItem>)}
                                </List>
                                <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: "action.hover" }}>
                                    <Typography variant="body2" color="text.secondary">Potential revenue</Typography>
                                    <Typography variant="h5" fontWeight={700}>${Number(customer.revenue || 0).toLocaleString()}</Typography>
                                </Box>
                            </>}
                            {tab === 1 && <>
                                <Button startIcon={<AddIcon />} variant="contained" size="small" onClick={() => setTaskDialogOpen(true)}>Add task</Button>
                                <List sx={{ mt: 1 }}>
                                    {tasks.length === 0 && <Typography color="text.secondary" sx={{ py: 3 }}>No tasks yet. Add a follow-up to keep the conversation moving.</Typography>}
                                    {tasks.map((task) => <ListItem key={task.id} divider disableGutters secondaryAction={<IconButton color={task.status === "Completed" ? "success" : "default"} onClick={() => toggleTask(task)}><CheckCircleIcon /></IconButton>}>
                                        <ListItemText primary={task.title} secondary={`${task.task_type} · ${formatDate(task.due_date)}`} sx={{ textDecoration: task.status === "Completed" ? "line-through" : "none" }} />
                                    </ListItem>)}
                                </List>
                            </>}
                            {tab === 2 && <>
                                <Stack spacing={1} direction="row" alignItems="flex-end">
                                    <TextField fullWidth label="Add a note" placeholder="What happened in the latest conversation?" multiline minRows={2} value={note} onChange={(event) => setNote(event.target.value)} />
                                    <Button variant="contained" onClick={addNote}>Save</Button>
                                </Stack>
                                <List sx={{ mt: 2 }}>
                                    {notes.length === 0 && <Typography color="text.secondary" sx={{ py: 3 }}>No notes yet.</Typography>}
                                    {notes.map((item) => <ListItem key={item.id} divider disableGutters secondaryAction={<IconButton edge="end" aria-label="Delete note" onClick={() => setDeleteDialog({ open: true, id: item.id, content: item.content })}><DeleteIcon /></IconButton>} sx={{ alignItems: "flex-start" }}>
                                        <ListItemText primary={item.content} secondary={formatDate(item.created_at)} />
                                    </ListItem>)}
                                </List>
                                {notes.length > 0 && <Box sx={{ mt: 2 }}><Button size="small" variant="outlined" disabled={aiLoading === "summary"} onClick={summarizeNotes}>{aiLoading === "summary" ? "Summarizing..." : "Summarize notes with AI"}</Button></Box>}
                                {meetingSummary && <Box sx={{ mt: 2, p: 2, bgcolor: "action.hover", borderRadius: 2 }}><Typography fontWeight={700}>AI meeting summary</Typography><Typography variant="body2" sx={{ mt: 0.5 }}>{meetingSummary.summary}</Typography><Typography variant="subtitle2" sx={{ mt: 1 }}>Action items</Typography>{meetingSummary.action_items.map((item) => <Typography key={item} variant="body2">• {item}</Typography>)}<Stack direction="row" spacing={1} sx={{ mt: 1.5 }}><Button size="small" onClick={() => saveAsNote(summaryText, "Meeting summary saved to notes.")} disabled={aiLoading === "save"}>Save to notes</Button><Button size="small" variant="contained" onClick={createActionTasks} disabled={aiLoading === "tasks"}>{aiLoading === "tasks" ? "Creating..." : "Create follow-up tasks"}</Button></Stack></Box>}
                            </>}
                            {tab === 3 && <List disablePadding>
                                {activities.length === 0 && <Typography color="text.secondary" sx={{ py: 3 }}>No activity has been recorded yet.</Typography>}
                                {activities.map((activity) => <ListItem key={activity.id} divider disableGutters secondaryAction={null} sx={{ alignItems: "flex-start" }}><ListItemText primary={activity.action} secondary={`${activity.details || ""} · ${formatDate(activity.created_at)}`} /></ListItem>)}
                            </List>}
                            {tab === 4 && <Box>
                                <Alert severity="info" icon={false} sx={{ mb: 2, py: 0 }}>Only use AI with customer data you are allowed to share with Gemini.</Alert>
                                {renderAiSection("Lead Score", <TrendingUpIcon color="primary" />, <>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                        <Button size="small" variant="contained" disabled={aiLoading === "score"} onClick={scoreLead}>{aiLoading === "score" ? "Scoring..." : "Score lead"}</Button>
                                    </Stack>
                                    {leadScore && <Box sx={{ mt: 2 }}><Stack direction="row" spacing={1} alignItems="center"><Chip label={`${leadScore.score}% likely to convert`} color={leadScore.score >= 70 ? "success" : leadScore.score >= 40 ? "warning" : "default"} /><Typography variant="body2">{leadScore.label} intent</Typography></Stack><Typography variant="body2" sx={{ mt: 1 }}>{leadScore.recommended_action}</Typography>{leadScore.reasons.map((reason) => <Typography key={reason} variant="body2" color="text.secondary">• {reason}</Typography>)}</Box>}
                                </>)}
                                {renderAiSection("Customer Health", <FitnessCenterIcon color="secondary" />, <>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                        <Button size="small" variant="contained" disabled={aiLoading === "health"} onClick={loadHealth}>{aiLoading === "health" ? "Analyzing..." : "Check health"}</Button>
                                    </Stack>
                                    {customerHealth && <Box sx={{ mt: 2 }}><Stack direction="row" spacing={1} alignItems="center"><Chip label={customerHealth.label} color={customerHealth.label === "Strong" || customerHealth.label === "Healthy" ? "success" : customerHealth.label === "At Risk" ? "error" : "warning"} /><Typography variant="body2">Health score: {customerHealth.score}/100</Typography></Stack><Typography variant="body2" sx={{ mt: 1 }}>{customerHealth.summary}</Typography>{customerHealth.risk_factors.map((factor) => <Typography key={factor} variant="body2" color="error.main">• {factor}</Typography>)}{customerHealth.positive_signals.map((signal) => <Typography key={signal} variant="body2" color="success.main">• {signal}</Typography>)}</Box>}
                                </>)}
                                {renderAiSection("Next Action", <NavigationIcon color="info" />, <>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                        <Button size="small" variant="contained" disabled={aiLoading === "next"} onClick={loadNextAction}>{aiLoading === "next" ? "Planning..." : "Suggest next action"}</Button>
                                    </Stack>
                                    {nextAction && <Box sx={{ mt: 2 }}><Stack direction="row" spacing={1} alignItems="center"><Chip label={`${nextAction.priority} priority`} color={nextAction.priority === "high" ? "error" : nextAction.priority === "medium" ? "warning" : "default"} /></Stack><Typography variant="body2" sx={{ mt: 1 }}>{nextAction.action}</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{nextAction.reasoning}</Typography>{nextAction.suggested_task && <Button size="small" variant="outlined" sx={{ mt: 1 }} onClick={() => { }}>{nextAction.suggested_task}</Button>}</Box>}
                                </>)}
                                {renderAiSection("Follow-up Email", <MailIcon color="primary" />, <>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                        <Button size="small" variant="contained" disabled={aiLoading === "email"} onClick={generateEmail}>{aiLoading === "email" ? "Writing..." : emailDraft ? "Regenerate email" : "Generate follow-up"}</Button>
                                    </Stack>
                                    {emailDraft && <Box sx={{ mt: 2, p: 1.5, bgcolor: "action.hover", borderRadius: 1 }}><Typography variant="subtitle2">{emailDraft.subject}</Typography><Typography variant="body2" sx={{ whiteSpace: "pre-wrap", mt: 0.5 }}>{emailDraft.body}</Typography><Stack direction="row" spacing={1} sx={{ mt: 1.5 }}><Button size="small" onClick={copyEmail}>Copy</Button><Button size="small" onClick={() => saveAsNote(emailText, "Email draft saved to notes.")} disabled={aiLoading === "save"}>Save to notes</Button></Stack></Box>}
                                </>)}
                                {renderAiSection("Meeting Summary", <SummarizeIcon color="warning" />, <>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                        <Button size="small" variant="outlined" disabled={aiLoading === "summary" || notes.length === 0} onClick={summarizeNotes}>{aiLoading === "summary" ? "Summarizing..." : "Summarize notes with AI"}</Button>
                                    </Stack>
                                    {meetingSummary && <Box sx={{ mt: 2 }}><Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{meetingSummary.summary}</Typography><Typography variant="subtitle2" sx={{ mt: 1 }}>Key points</Typography>{meetingSummary.key_points.map((item) => <Typography key={item} variant="body2" color="text.secondary">• {item}</Typography>)}<Typography variant="subtitle2" sx={{ mt: 1 }}>Action items</Typography>{meetingSummary.action_items.map((item) => <Typography key={item} variant="body2">• {item}</Typography>)}<Stack direction="row" spacing={1} sx={{ mt: 1.5 }}><Button size="small" onClick={() => saveAsNote(summaryText, "Meeting summary saved to notes.")} disabled={aiLoading === "save"}>Save to notes</Button><Button size="small" variant="contained" onClick={createActionTasks} disabled={aiLoading === "tasks"}>{aiLoading === "tasks" ? "Creating..." : "Create follow-up tasks"}</Button></Stack></Box>}
                                </>)}
                                {renderAiSection("Ask AI", <QuestionAnswerIcon color="action" />, <>
                                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                                        <TextField fullWidth size="small" value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} placeholder="Ask anything about this customer..." onKeyDown={(event) => { if (event.key === "Enter") askAssistant(); }} />
                                        <Button variant="contained" disabled={aiLoading === "assistant" || !assistantQuestion.trim()} onClick={askAssistant} sx={{ whiteSpace: "nowrap" }}>{aiLoading === "assistant" ? "Thinking..." : "Ask AI"}</Button>
                                    </Stack>
                                    {assistantAnswer && <Box sx={{ mt: 2, p: 2, bgcolor: "action.hover", borderRadius: 2 }}><Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{assistantAnswer}</Typography></Box>}
                                </>)}
                            </Box>}
                        </>}
                    </Box>
                    <TaskDialog open={taskDialogOpen} customerId={customer.id} onClose={() => setTaskDialogOpen(false)} onSubmit={createTask} />
                    <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, content: "" })}>
                        <DialogTitle>Delete note</DialogTitle>
                        <DialogContent>
                            <DialogContentText>
                                Are you sure you want to delete this note? This action cannot be undone.
                            </DialogContentText>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setDeleteDialog({ open: false, id: null, content: "" })}>Cancel</Button>
                            <Button onClick={removeNote} color="error" variant="contained">Delete</Button>
                        </DialogActions>
                    </Dialog>
                </Box>
            )}
        </Drawer>
    );
}

export default CustomerDrawer;
