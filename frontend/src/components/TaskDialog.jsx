import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
} from "@mui/material";

function toInputDate(value) {
    return value ? new Date(value).toISOString().slice(0, 16) : "";
}

function TaskDialog({ open, customers = [], customerId, task, onClose, onSubmit }) {
    const { register, handleSubmit, reset } = useForm();

    useEffect(() => {
        reset({
            title: task?.title || "",
            description: task?.description || "",
            due_date: toInputDate(task?.due_date),
            task_type: task?.task_type || "Todo",
            customer_id: customerId || task?.customer_id || "",
        });
    }, [task, customerId, reset, open]);

    const submit = (data) => onSubmit({
        ...data,
        customer_id: Number(data.customer_id),
        due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
        ...(task ? { status: task.status } : {}),
    });

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{task ? "Edit task" : "Create task"}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {!customerId && (
                        <TextField select label="Customer" {...register("customer_id", { required: true })}>
                            {customers.map((customer) => <MenuItem key={customer.id} value={customer.id}>{customer.name}</MenuItem>)}
                        </TextField>
                    )}
                    <TextField label="Task title" {...register("title", { required: true })} />
                    <TextField label="Description" multiline minRows={3} {...register("description")} />
                    <TextField label="Due date" type="datetime-local" InputLabelProps={{ shrink: true }} {...register("due_date")} />
                    <TextField select label="Task type" {...register("task_type")}>
                        {["Todo", "Call", "Meeting", "Email"].map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
                    </TextField>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit(submit)}>{task ? "Save changes" : "Create task"}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default TaskDialog;
