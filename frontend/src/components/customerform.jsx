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
    Box,
    Typography,
    IconButton,
    useTheme,
    Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const contactFields = [
    ["name", "Name", true],
    ["email", "Email", true],
    ["company", "Company"],
    ["phone", "Phone"],
    ["city", "City"],
];

const businessFields = [
    ["industry", "Industry"],
    ["source", "Lead source"],
    ["revenue", "Revenue"],
];

function CustomerForm({ open, customer, onClose, onSubmit }) {
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const theme = useTheme();

    useEffect(() => {
        if (open) {
            reset(customer || {
                name: "", email: "", company: "", phone: "", city: "", industry: "", source: "",
                revenue: 0, lead_status: "New", priority: "Medium",
            });
        }
    }, [customer, reset, open]);

    const submit = (data) => {
        onSubmit({ ...data, revenue: Number(data.revenue || 0) });
    };

    const renderField = ([name, label, required]) => (
        <TextField
            key={name}
            fullWidth
            size="small"
            label={label}
            type={name === "email" ? "email" : name === "revenue" ? "number" : "text"}
            inputProps={name === "revenue" ? { min: 0, step: "0.01" } : undefined}
            error={!!errors[name]}
            helperText={errors[name]?.message}
            {...register(name, { required: required ? `${label} is required` : false })}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
        />
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{ sx: { borderRadius: 3 } }}
        >
            <DialogTitle sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pb: 2,
            }}>
                <Typography variant="h6" fontWeight={700}>
                    {customer ? "Edit Customer" : "Add Customer"}
                </Typography>
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        color: "text.secondary",
                        "&:hover": { bgcolor: "action.hover", color: "text.primary" },
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2.5} sx={{ pt: 2, pb: 1 }}>
                    <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1.5, display: "block", textTransform: "uppercase", letterSpacing: 0.5 }}>
                            Contact Information
                        </Typography>
                        <Stack spacing={2}>
                            {contactFields.map(renderField)}
                        </Stack>
                    </Box>
                    <Divider />
                    <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1.5, display: "block", textTransform: "uppercase", letterSpacing: 0.5 }}>
                            Business Details
                        </Typography>
                        <Stack spacing={2}>
                            {businessFields.map(renderField)}
                        </Stack>
                    </Box>
                    <Divider />
                    <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 1.5, display: "block", textTransform: "uppercase", letterSpacing: 0.5 }}>
                            Classification
                        </Typography>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Lead stage"
                                {...register("lead_status")}
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                            >
                                {["New", "Lead", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"].map((stage) => (
                                    <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                                ))}
                            </TextField>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Priority"
                                {...register("priority")}
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                            >
                                {["Low", "Medium", "High"].map((priority) => (
                                    <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions sx={{
                px: 3,
                py: 2,
                borderTop: `1px solid ${theme.palette.divider}`,
                gap: 1,
            }}>
                <Button onClick={onClose} sx={{ borderRadius: 2, textTransform: "none" }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit(submit)}
                    sx={{ borderRadius: 2, textTransform: "none", px: 3, fontWeight: 600 }}
                >
                    {customer ? "Save Changes" : "Add Customer"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default CustomerForm;
