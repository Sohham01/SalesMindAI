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
import SendIcon from "@mui/icons-material/Send";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BoltIcon from "@mui/icons-material/Bolt";
import BusinessIcon from "@mui/icons-material/Business";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkIcon from "@mui/icons-material/Work";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import TaskDialog from "./TaskDialog";
import api from "../services/api";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";
import { useToast } from "../contexts/ToastContext";

const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date";

const detailIconMap = {
    Company: BusinessIcon,
    Email: EmailIcon,
    Phone: PhoneIcon,
    City: LocationOnIcon,
    Industry: WorkIcon,
    "Lead source": AccountBalanceIcon,
};

function CustomerDrawer({ customer, onClose, onEdit }) {
    const { format: fmt } = useCurrencyFormatter();
    const { addToast } = useToast();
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

    useEffect(() => { resetAi(); }, [customer?.id]);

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

    const createTask = async (data) => {
        try {
            await api.post("/tasks/", data);
            setTaskDialogOpen(false);
            addToast("Task created.", { severity: "success" });
            loadDetails();
        } catch {
            addToast("Failed to create task.", { severity: "error" });
        }
    };
    const toggleTask = async (task) => {
        try {
            const newStatus = task.status === "Completed" ? "Pending" : "Completed";
            await api.put(`/tasks/${task.id}`, { ...task, status: newStatus });
            addToast(`Task marked as ${newStatus === "Completed" ? "completed" : "open"}.`, { severity: "success" });
            loadDetails();
        } catch {
            addToast("Failed to update task.", { severity: "error" });
        }
    };
    const addNote = async () => {
        if (!note.trim()) return;
        try {
            await api.post("/notes/", { content: note.trim(), customer_id: customer.id });
            setNote("");
            addToast("Note added.", { severity: "success" });
            loadDetails();
        } catch {
            addToast("Failed to add note.", { severity: "error" });
        }
    };
    const removeNote = async () => {
        try {
            await api.delete(`/notes/${deleteDialog.id}`);
            setDeleteDialog({ open: false, id: null, content: "" });
            addToast("Note deleted.", { severity: "success" });
            loadDetails();
        } catch {
            addToast("Failed to delete note.", { severity: "error" });
        }
    };

    const runAi = async (action, request) => {
        setAiLoading(action);
        setAiError("");
        try { return await request(); }
        catch (error) {
            const msg = error.response?.data?.detail || "AI could not complete this request. Please try again.";
            setAiError(msg);
            addToast(msg, { severity: "error" });
            return null;
        }
        finally { setAiLoading(""); }
    };

    const scoreLead = async () => { const r = await runAi("score", () => api.post(`/ai/customers/${customer.id}/lead-score`)); if (r) setLeadScore(r.data); };
    const loadHealth = async () => { const r = await runAi("health", () => api.post(`/ai/customers/${customer.id}/health`)); if (r) setCustomerHealth(r.data); };
    const loadNextAction = async () => { const r = await runAi("next", () => api.post(`/ai/customers/${customer.id}/next-action`)); if (r) setNextAction(r.data); };
    const generateEmail = async () => { const r = await runAi("email", () => api.post(`/ai/customers/${customer.id}/follow-up-email`, { tone: "professional", goal: "Move the sales conversation forward with a clear next step" })); if (r) setEmailDraft(r.data); };
    const summarizeNotes = async () => {
        const combinedNotes = notes.map((item) => item.content).join("\n\n");
        const r = await runAi("summary", () => api.post(`/ai/customers/${customer.id}/meeting-summary`, { meeting_notes: combinedNotes }));
        if (r) setMeetingSummary(r.data);
    };
    const askAssistant = async () => {
        if (!assistantQuestion.trim()) return;
        const r = await runAi("assistant", () => api.post(`/ai/customers/${customer.id}/assistant`, { question: assistantQuestion.trim() }));
        if (r) setAssistantAnswer(r.data.answer);
    };

    const emailText = emailDraft ? `Subject: ${emailDraft.subject}\n\n${emailDraft.body}` : "";
    const summaryText = meetingSummary ? `AI meeting summary\n\n${meetingSummary.summary}\n\nKey points:\n${meetingSummary.key_points.map((item) => `• ${item}`).join("\n")}\n\nAction items:\n${meetingSummary.action_items.map((item) => `• ${item}`).join("\n")}` : "";

    const copyEmail = async () => {
        try { await navigator.clipboard.writeText(emailText); addToast("Email copied to clipboard.", { severity: "success" }); }
        catch { addToast("Could not copy. Please select and copy manually.", { severity: "warning" }); }
    };

    const saveMeetingSummaryAndTasks = async () => {
        if (!meetingSummary) return;
        const r = await runAi("save", () => api.post("/ai/meeting-summary/save", {
            customer_id: customer.id,
            summary: meetingSummary.summary,
            key_points: meetingSummary.key_points,
            action_items: meetingSummary.action_items,
        }));
        if (r) {
            addToast(`Meeting summary saved. ${r.data.tasks_created} follow-up task(s) created.`, { severity: "success" });
            loadDetails();
        }
    };

    const detailItems = [
        ["Company", customer?.company], ["Email", customer?.email], ["Phone", customer?.phone],
        ["City", customer?.city], ["Industry", customer?.industry], ["Lead source", customer?.source],
    ];

    const renderAiSection = (title, icon, children) => (
        <Card variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <Box sx={{ color: "primary.main", display: "flex" }}>{icon}</Box>
                    <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
                </Stack>
                {children}
            </CardContent>
        </Card>
    );

    return (
        <Drawer anchor="right" open={Boolean(customer)} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 560 }, borderRadius: { xs: 0, sm: "16px 0 0 16px" } } }}>
            {customer && (
                <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                    <Box sx={{ p: 3, pb: 2, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
                        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Avatar
                                    sx={{
                                        bgcolor: "primary.main",
                                        width: 48,
                                        height: 48,
                                        fontSize: "1.1rem",
                                        fontWeight: 600,
                                        boxShadow: (theme) => `0 2px 8px ${theme.palette.primary.main}40`,
                                    }}
                                >
                                    {customer.name.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" fontWeight={700}>{customer.name}</Typography>
                                    <Typography variant="body2" color="text.secondary">{customer.company || "Independent contact"}</Typography>
                                </Box>
                            </Stack>
                            <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary" }}><CloseIcon /></IconButton>
                        </Stack>
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
                            <Chip label={customer.lead_status || "New"} color="primary" size="small" sx={{ fontWeight: 600 }} />
                            {customer.priority && <Chip label={`${customer.priority} priority`} variant="outlined" size="small" />}
                            {customer.lead_score > 0 && (
                                <Chip
                                    icon={<TrendingUpIcon />}
                                    label={`Score: ${customer.lead_score}/100`}
                                    size="small"
                                    color={customer.lead_score >= 70 ? "success" : customer.lead_score >= 40 ? "warning" : "default"}
                                    sx={{ fontWeight: 600, "& .MuiChip-icon": { fontSize: 14 } }}
                                />
                            )}
                            {customer.next_best_action && (
                                <Chip
                                    icon={<BoltIcon />}
                                    label={customer.next_best_action}
                                    size="small"
                                    variant="outlined"
                                    color="info"
                                    sx={{ fontWeight: 500, maxWidth: 280, "& .MuiChip-icon": { fontSize: 14 } }}
                                />
                            )}
                            <Button size="small" onClick={() => onEdit(customer)} sx={{ textTransform: "none", fontWeight: 600, ml: "auto" }}>Edit customer</Button>
                        </Stack>
                    </Box>

                    <Tabs
                        value={tab}
                        onChange={(_, value) => setTab(value)}
                        variant="scrollable"
                        scrollButtons={false}
                        sx={{
                            minHeight: 44,
                            "& .MuiTab-root": { minHeight: 44, textTransform: "none", fontWeight: 600, fontSize: "0.8rem" },
                        }}
                    >
                        <Tab label="Overview" />
                        <Tab label={`Tasks (${tasks.length})`} />
                        <Tab label={`Notes (${notes.length})`} />
                        <Tab label="Activity" />
                        <Tab label="AI Insights" />
                    </Tabs>

                    <Box sx={{ p: 3, overflowY: "auto", flexGrow: 1 }}>
                        {loading ? (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress /></Box>
                        ) : (
                            <>
                                {aiError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setAiError("")}>{aiError}</Alert>}
                                {notice && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}

                                {tab === 0 && (
                                    <>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1.5, display: "block", textTransform: "uppercase", letterSpacing: 0.5 }}>Contact Details</Typography>
                                        <List disablePadding>
                                            {detailItems.map(([label, value]) => {
                                                const Icon = detailIconMap[label];
                                                return (
                                                    <ListItem key={label} disableGutters divider sx={{ py: 1.25 }}>
                                                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: "100%" }}>
                                                            {Icon && <Icon sx={{ fontSize: 18, color: "text.disabled" }} />}
                                                            <Box sx={{ flex: 1 }}>
                                                                <Typography variant="caption" color="text.secondary">{label}</Typography>
                                                                <Typography variant="body2" fontWeight={500}>{value || "Not added"}</Typography>
                                                            </Box>
                                                        </Stack>
                                                    </ListItem>
                                                );
                                            })}
                                        </List>
                                        <Card variant="outlined" sx={{ mt: 2.5, borderRadius: 2, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.lighter}, ${theme.palette.success.lighter || theme.palette.success.light})` }}>
                                            <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
                                                <Typography variant="caption" color="text.secondary">Potential revenue</Typography>
                                                <Typography variant="h5" fontWeight={700}>{fmt(customer.revenue)}</Typography>
                                            </CardContent>
                                        </Card>
                                    </>
                                )}

                                {tab === 1 && (
                                    <>
                                        <Button startIcon={<AddIcon />} variant="contained" size="small" onClick={() => setTaskDialogOpen(true)} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 2 }}>
                                            Add task
                                        </Button>
                                        {tasks.length === 0 ? (
                                            <Box sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                                                <CalendarTodayIcon sx={{ fontSize: 40, opacity: 0.2, mb: 1 }} />
                                                <Typography>No tasks yet. Add a follow-up to keep the conversation moving.</Typography>
                                            </Box>
                                        ) : (
                                            <List disablePadding>
                                                {tasks.map((task) => (
                                                    <ListItem key={task.id} divider disableGutters sx={{ py: 1.25 }} secondaryAction={
                                                        <IconButton color={task.status === "Completed" ? "success" : "default"} onClick={() => toggleTask(task)} size="small">
                                                            <CheckCircleIcon />
                                                        </IconButton>
                                                    }>
                                                        <ListItemText
                                                            primary={<Typography variant="body2" fontWeight={600} sx={{ textDecoration: task.status === "Completed" ? "line-through" : "none" }}>{task.title}</Typography>}
                                                            secondary={`${task.task_type} · ${formatDate(task.due_date)}`}
                                                        />
                                                    </ListItem>
                                                ))}
                                            </List>
                                        )}
                                    </>
                                )}

                                {tab === 2 && (
                                    <>
                                        <Stack spacing={1} sx={{ mb: 2 }}>
                                            <TextField fullWidth size="small" label="Add a note" placeholder="What happened in the latest conversation?" multiline minRows={2} value={note} onChange={(event) => setNote(event.target.value)} sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }} />
                                            <Button variant="contained" size="small" onClick={addNote} disabled={!note.trim()} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, alignSelf: "flex-end" }}>Save</Button>
                                        </Stack>
                                        {notes.length === 0 ? (
                                            <Box sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                                                <Typography>No notes yet.</Typography>
                                            </Box>
                                        ) : (
                                            <List disablePadding>
                                                {notes.map((item) => (
                                                    <ListItem key={item.id} divider disableGutters sx={{ py: 1.25, alignItems: "flex-start" }} secondaryAction={
                                                        <IconButton edge="end" aria-label="Delete note" onClick={() => setDeleteDialog({ open: true, id: item.id, content: item.content })} size="small" sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}>
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    }>
                                                        <ListItemText primary={item.content} secondary={formatDate(item.created_at)} />
                                                    </ListItem>
                                                ))}
                                            </List>
                                        )}
                                        {notes.length > 0 && (
                                            <Box sx={{ mt: 2 }}>
                                                <Button size="small" variant="outlined" disabled={aiLoading === "summary"} onClick={summarizeNotes} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}>
                                                    {aiLoading === "summary" ? "Summarizing..." : "Summarize notes with AI"}
                                                </Button>
                                            </Box>
                                        )}
                                        {meetingSummary && (
                                            <Card variant="outlined" sx={{ mt: 2, borderRadius: 2 }}>
                                                <CardContent>
                                                    <Typography fontWeight={700} sx={{ mb: 1 }}>AI Meeting Summary</Typography>
                                                    <Typography variant="body2" sx={{ mb: 1.5, lineHeight: 1.7 }}>{meetingSummary.summary}</Typography>
                                                    <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Action items</Typography>
                                                    {meetingSummary.action_items.map((item) => (
                                                        <Typography key={item} variant="body2" color="text.secondary">• {item}</Typography>
                                                    ))}
                                                    <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                                                        <Button size="small" variant="contained" onClick={saveMeetingSummaryAndTasks} disabled={aiLoading === "save"} sx={{ textTransform: "none", fontWeight: 600 }}>
                                                            {aiLoading === "save" ? "Saving..." : "Save & create tasks"}
                                                        </Button>
                                                    </Stack>
                                                </CardContent>
                                            </Card>
                                        )}
                                    </>
                                )}

                                {tab === 3 && (
                                    <List disablePadding>
                                        {activities.length === 0 ? (
                                            <Box sx={{ py: 4, textAlign: "center", color: "text.secondary" }}>
                                                <Typography>No activity has been recorded yet.</Typography>
                                            </Box>
                                        ) : (
                                            activities.map((activity) => (
                                                <ListItem key={activity.id} divider disableGutters sx={{ py: 1.25, alignItems: "flex-start" }}>
                                                    <ListItemText primary={<Typography variant="body2" fontWeight={500}>{activity.action}</Typography>} secondary={`${activity.details || ""} · ${formatDate(activity.created_at)}`} />
                                                </ListItem>
                                            ))
                                        )}
                                    </List>
                                )}

                                {tab === 4 && (
                                    <Box>
                                        <Alert severity="info" icon={false} sx={{ mb: 2, borderRadius: 2, py: 0 }}>Only use AI with customer data you are allowed to share with Gemini.</Alert>

                                        {renderAiSection("Lead Score", <TrendingUpIcon sx={{ fontSize: 20 }} />, (
                                            <>
                                                <Button size="small" variant="contained" disabled={aiLoading === "score"} onClick={scoreLead} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 1.5 }}>
                                                    {aiLoading === "score" ? "Scoring..." : "Score lead"}
                                                </Button>
                                                {leadScore && (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                                            <Chip label={`${leadScore.score}% likely to convert`} color={leadScore.score >= 70 ? "success" : leadScore.score >= 40 ? "warning" : "default"} size="small" />
                                                            <Typography variant="body2">{leadScore.label} intent</Typography>
                                                        </Stack>
                                                        <Typography variant="body2" sx={{ mb: 1 }}>{leadScore.recommended_action}</Typography>
                                                        {leadScore.reasons.map((reason) => <Typography key={reason} variant="body2" color="text.secondary">• {reason}</Typography>)}
                                                    </Box>
                                                )}
                                            </>
                                        ))}

                                        {renderAiSection("Customer Health", <FitnessCenterIcon sx={{ fontSize: 20, color: "secondary.main" }} />, (
                                            <>
                                                <Button size="small" variant="contained" disabled={aiLoading === "health"} onClick={loadHealth} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 1.5 }}>
                                                    {aiLoading === "health" ? "Analyzing..." : "Check health"}
                                                </Button>
                                                {customerHealth && (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                                            <Chip label={customerHealth.label} color={customerHealth.label === "Strong" || customerHealth.label === "Healthy" ? "success" : customerHealth.label === "At Risk" ? "error" : "warning"} size="small" />
                                                            <Typography variant="body2">Health score: {customerHealth.score}/100</Typography>
                                                        </Stack>
                                                        <Typography variant="body2" sx={{ mb: 1 }}>{customerHealth.summary}</Typography>
                                                        {customerHealth.risk_factors.map((factor) => <Typography key={factor} variant="body2" color="error.main" sx={{ fontSize: "0.85rem" }}>• {factor}</Typography>)}
                                                        {customerHealth.positive_signals.map((signal) => <Typography key={signal} variant="body2" color="success.main" sx={{ fontSize: "0.85rem" }}>• {signal}</Typography>)}
                                                    </Box>
                                                )}
                                            </>
                                        ))}

                                        {renderAiSection("Next Action", <NavigationIcon sx={{ fontSize: 20, color: "info.main" }} />, (
                                            <>
                                                <Button size="small" variant="contained" disabled={aiLoading === "next"} onClick={loadNextAction} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 1.5 }}>
                                                    {aiLoading === "next" ? "Planning..." : "Suggest next action"}
                                                </Button>
                                                {nextAction && (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Chip label={`${nextAction.priority} priority`} color={nextAction.priority === "high" ? "error" : nextAction.priority === "medium" ? "warning" : "default"} size="small" sx={{ mb: 1 }} />
                                                        <Typography variant="body2" sx={{ mb: 0.5 }}>{nextAction.action}</Typography>
                                                        <Typography variant="body2" color="text.secondary">{nextAction.reasoning}</Typography>
                                                    </Box>
                                                )}
                                            </>
                                        ))}

                                        {renderAiSection("Follow-up Email", <MailIcon sx={{ fontSize: 20 }} />, (
                                            <>
                                                <Button size="small" variant="contained" disabled={aiLoading === "email"} onClick={generateEmail} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 1.5 }}>
                                                    {aiLoading === "email" ? "Writing..." : emailDraft ? "Regenerate email" : "Generate follow-up"}
                                                </Button>
                                                {emailDraft && (
                                                    <Card variant="outlined" sx={{ borderRadius: 2 }}>
                                                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                                                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>{emailDraft.subject}</Typography>
                                                            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", color: "text.secondary", lineHeight: 1.7 }}>{emailDraft.body}</Typography>
                                                            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                                                                <Button size="small" startIcon={<ContentCopyIcon />} onClick={copyEmail} sx={{ textTransform: "none" }}>Copy</Button>
                                                                <Button size="small" onClick={() => { api.post("/notes/", { content: emailText, customer_id: customer.id }).then(() => { addToast("Email draft saved to notes.", { severity: "success" }); loadDetails(); }).catch(() => addToast("Failed to save email.", { severity: "error" })); }} sx={{ textTransform: "none" }}>Save to notes</Button>
                                                            </Stack>
                                                        </CardContent>
                                                    </Card>
                                                )}
                                            </>
                                        ))}

                                        {renderAiSection("Meeting Summary", <SummarizeIcon sx={{ fontSize: 20, color: "warning.main" }} />, (
                                            <>
                                                <Button size="small" variant="outlined" disabled={aiLoading === "summary" || notes.length === 0} onClick={summarizeNotes} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, mb: 1.5 }}>
                                                    {aiLoading === "summary" ? "Summarizing..." : "Summarize notes with AI"}
                                                </Button>
                                                {meetingSummary && (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", mb: 1.5, lineHeight: 1.7 }}>{meetingSummary.summary}</Typography>
                                                        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Key points</Typography>
                                                        {meetingSummary.key_points.map((item) => <Typography key={item} variant="body2" color="text.secondary">• {item}</Typography>)}
                                                        <Typography variant="subtitle2" sx={{ mt: 1, mb: 0.5 }}>Action items</Typography>
                                                        {meetingSummary.action_items.map((item) => <Typography key={item} variant="body2">• {item}</Typography>)}
                                                        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                                                            <Button size="small" variant="contained" onClick={saveMeetingSummaryAndTasks} disabled={aiLoading === "save"} sx={{ textTransform: "none", fontWeight: 600 }}>
                                                                {aiLoading === "save" ? "Saving..." : "Save & create tasks"}
                                                            </Button>
                                                        </Stack>
                                                    </Box>
                                                )}
                                            </>
                                        ))}

                                        {renderAiSection("Ask AI", <QuestionAnswerIcon sx={{ fontSize: 20 }} />, (
                                            <>
                                                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        value={assistantQuestion}
                                                        onChange={(event) => setAssistantQuestion(event.target.value)}
                                                        placeholder="Ask anything about this customer..."
                                                        onKeyDown={(event) => { if (event.key === "Enter") askAssistant(); }}
                                                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                                    />
                                                    <Button
                                                        variant="contained"
                                                        disabled={aiLoading === "assistant" || !assistantQuestion.trim()}
                                                        onClick={askAssistant}
                                                        startIcon={aiLoading === "assistant" ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                                                        sx={{ whiteSpace: "nowrap", borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                                                    >
                                                        {aiLoading === "assistant" ? "Thinking..." : "Ask"}
                                                    </Button>
                                                </Stack>
                                                {assistantAnswer && (
                                                    <Card variant="outlined" sx={{ mt: 1.5, borderRadius: 2 }}>
                                                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                                                            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{assistantAnswer}</Typography>
                                                        </CardContent>
                                                    </Card>
                                                )}
                                            </>
                                        ))}
                                    </Box>
                                )}
                            </>
                        )}
                    </Box>

                    <TaskDialog open={taskDialogOpen} customerId={customer.id} onClose={() => setTaskDialogOpen(false)} onSubmit={createTask} />
                    <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, content: "" })}>
                        <DialogTitle>Delete note</DialogTitle>
                        <DialogContent><DialogContentText>Are you sure you want to delete this note? This action cannot be undone.</DialogContentText></DialogContent>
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
