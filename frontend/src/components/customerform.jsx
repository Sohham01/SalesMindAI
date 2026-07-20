import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    MenuItem,
    Stack,
    TextField,
} from "@mui/material";

const fields = [
    ["name", "Name", true],
    ["email", "Email", true],
    ["company", "Company"],
    ["phone", "Phone"],
    ["city", "City"],
    ["industry", "Industry"],
    ["source", "Lead source"],
    ["revenue", "Revenue"],
];

function CustomerForm({ open, customer, onClose, onSubmit }) {
    const { register, handleSubmit, reset } = useForm();

    useEffect(() => {
        reset(customer || {
            name: "", email: "", company: "", phone: "", city: "", industry: "", source: "",
            revenue: 0, lead_status: "New", priority: "Medium",
        });
    }, [customer, reset, open]);

    const submit = (data) => {
        onSubmit({ ...data, revenue: Number(data.revenue || 0) });
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{customer ? "Edit Customer" : "Add Customer"}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {fields.map(([name, label, required]) => (
                        <TextField
                            key={name}
                            fullWidth
                            label={label}
                            type={name === "email" ? "email" : name === "revenue" ? "number" : "text"}
                            inputProps={name === "revenue" ? { min: 0, step: "0.01" } : undefined}
                            {...register(name, { required: required ? `${label} is required` : false })}
                        />
                    ))}
                    <TextField select fullWidth label="Lead stage" {...register("lead_status")}>
                        {["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"].map((stage) => (
                            <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                        ))}
                    </TextField>
                    <TextField select fullWidth label="Priority" {...register("priority")}>
                        {["Low", "Medium", "High"].map((priority) => (
                            <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSubmit(submit)}>Save customer</Button>
            </DialogActions>
        </Dialog>
    );
}

export default CustomerForm;
