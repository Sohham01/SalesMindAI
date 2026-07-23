import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
    useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import api from "../services/api";

function toInputDate(value) {
    return value ? new Date(value).toISOString().slice(0, 16) : "";
}

function TaskDialog({ open, customers = [], customerId, task, onClose, onSubmit }) {
    const { register, handleSubmit, reset, watch, setValue } = useForm();
    const theme = useTheme();
    const [suggesting, setSuggesting] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState("");

    const watchedType = watch("task_type");
    const watchedCustomerId = watch("customer_id");

    useEffect(() => {
        reset({
            title: task?.title || "",
            description: task?.description || "",
            due_date: toInputDate(task?.due_date),
            task_type: task?.task_type || "Todo",
            priority: task?.priority || "Medium",
            customer_id: customerId || task?.customer_id || "",
        });
        setAiSuggestion("");
    }, [task, customerId, reset, open]);

    const submit = (data) => onSubmit({
        ...data,
        customer_id: Number(data.customer_id),
        due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
        ...(task ? { status: task.status } : {}),
    });

    const suggestTask = async () => {
        const cid = customerId || Number(watchedCustomerId);
        if (!cid) return;
        setSuggesting(true);
        setAiSuggestion("");
        try {
            const response = await api.post("/ai/task-suggestion", {
                customer_id: cid,
                task_type: watchedType || null,
            });
            setAiSuggestion(response.data.suggestion);
            setValue("title", response.data.suggestion);
            if (response.data.task_type) {
                setValue("task_type", response.data.task_type);
            }
        } catch {
        } finally {
            setSuggesting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 2 }}>
                <Typography variant="h6" fontWeight={700}>{task ? "Edit Task" : "Create Task"}</Typography>
                <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary", "&:hover": { bgcolor: "action.hover" } }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2.5} sx={{ pt: 1 }}>
                    {!customerId && (
                        <TextField
                            select
                            label="Customer"
                            size="small"
                            {...register("customer_id", { required: true })}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        >
                            {customers.map((customer) => (
                                <MenuItem key={customer.id} value={customer.id}>{customer.name}</MenuItem>
                            ))}
                        </TextField>
                    )}

                    <Stack direction="row" spacing={1} alignItems="center">
                        <TextField
                            label="Task title"
                            size="small"
                            fullWidth
                            {...register("title", { required: true })}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        />
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={suggestTask}
                            disabled={suggesting || (!customerId && !watchedCustomerId)}
                            startIcon={suggesting ? <CircularProgress size={14} /> : <AutoAwesomeIcon />}
                            sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, whiteSpace: "nowrap", minHeight: 40 }}
                        >
                            AI suggest
                        </Button>
                    </Stack>

                    {aiSuggestion && (
                        <Chip
                            icon={<AutoAwesomeIcon />}
                            label={`AI suggested: "${aiSuggestion}"`}
                            size="small"
                            color="info"
                            sx={{ alignSelf: "flex-start", fontWeight: 500 }}
                        />
                    )}

                    <TextField
                        label="Description"
                        size="small"
                        multiline
                        minRows={2}
                        {...register("description")}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                    />
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField
                            label="Due date"
                            type="datetime-local"
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            {...register("due_date")}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        />
                        <TextField
                            select
                            label="Task type"
                            size="small"
                            fullWidth
                            {...register("task_type")}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        >
                            {["Todo", "Call", "Meeting", "Email"].map((type) => (
                                <MenuItem key={type} value={type}>{type}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField
                            select
                            label="Priority"
                            size="small"
                            fullWidth
                            {...register("priority")}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        >
                            {["Low", "Medium", "High"].map((p) => (
                                <MenuItem key={p} value={p}>{p}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
                <Button onClick={onClose} sx={{ borderRadius: 2, textTransform: "none" }}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit(submit)} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, px: 3 }}>
                    {task ? "Save Changes" : "Create Task"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default TaskDialog;
