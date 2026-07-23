import {
    Avatar,
    Button,
    Chip,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Typography,
    useTheme,
    Box,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const statusColor = {
    Won: "success",
    Lost: "error",
    Qualified: "info",
    Proposal: "warning",
    Contacted: "secondary",
    Lead: "info",
    Negotiation: "warning",
    New: "primary",
};

const priorityColor = {
    High: "error",
    Medium: "warning",
    Low: "default",
};

const avatarColors = [
    "#1976d2", "#7b1fa2", "#0288d1", "#ed6c02",
    "#2e7d32", "#d32f2f", "#5c6bc0", "#ec407a",
];

function getAvatarColor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return avatarColors[Math.abs(hash) % avatarColors.length];
}

function CustomerTable({ customers, onDelete, onEdit, onView }) {
    const theme = useTheme();

    return (
        <TableContainer
            component={Paper}
            elevation={0}
            sx={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                overflow: "hidden",
            }}
        >
            <Table>
                <TableHead>
                    <TableRow sx={{ bgcolor: "action.hover" }}>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Customer</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: { xs: "none", md: "table-cell" } }}>Company</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: { xs: "none", lg: "table-cell" } }}>Email</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Stage</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5, display: { xs: "none", sm: "table-cell" } }}>Priority</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.5 }}>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {customers.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                <Typography color="text.secondary" sx={{ mb: 0.5 }}>No customers match your filters.</Typography>
                                <Typography variant="body2" color="text.disabled">Try adjusting your search or stage filter.</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                    {customers.map((customer) => (
                        <TableRow
                            key={customer.id}
                            hover
                            sx={{
                                transition: "all 0.15s ease",
                                cursor: "pointer",
                                "&:hover": {
                                    bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.02)",
                                },
                            }}
                            onClick={() => onView?.(customer)}
                        >
                            <TableCell>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Avatar
                                        sx={{
                                            width: 36,
                                            height: 36,
                                            bgcolor: getAvatarColor(customer.name),
                                            fontSize: "0.85rem",
                                            fontWeight: 600,
                                        }}
                                    >
                                        {customer.name.charAt(0).toUpperCase()}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.3 }}>
                                            {customer.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                                            {customer.city || "No location"}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </TableCell>
                            <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                                <Typography variant="body2" color={customer.company ? "text.primary" : "text.disabled"}>
                                    {customer.company || "—"}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ display: { xs: "none", lg: "table-cell" } }}>
                                <Typography variant="body2" sx={{ fontFamily: "monospace", fontSize: "0.8rem" }}>
                                    {customer.email}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Chip
                                    size="small"
                                    label={customer.lead_status || "New"}
                                    color={statusColor[customer.lead_status] || "default"}
                                    sx={{ fontWeight: 600, fontSize: "0.75rem", height: 26 }}
                                />
                            </TableCell>
                            <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                                {customer.priority ? (
                                    <Chip
                                        size="small"
                                        label={customer.priority}
                                        color={priorityColor[customer.priority] || "default"}
                                        variant="outlined"
                                        sx={{ fontWeight: 600, fontSize: "0.75rem", height: 26 }}
                                    />
                                ) : (
                                    <Typography variant="body2" color="text.disabled">—</Typography>
                                )}
                            </TableCell>
                            <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                                <Stack direction="row" spacing={0} justifyContent="flex-end">
                                    <Tooltip title="View details" arrow>
                                        <IconButton
                                            size="small"
                                            onClick={() => onView?.(customer)}
                                            sx={{
                                                color: "text.secondary",
                                                "&:hover": { color: "primary.main", bgcolor: "primary.lighter" },
                                            }}
                                        >
                                            <VisibilityIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Edit" arrow>
                                        <IconButton
                                            size="small"
                                            onClick={() => onEdit(customer)}
                                            sx={{
                                                color: "text.secondary",
                                                "&:hover": { color: "info.main", bgcolor: "info.lighter" },
                                            }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete" arrow>
                                        <IconButton
                                            size="small"
                                            onClick={() => onDelete(customer.id)}
                                            sx={{
                                                color: "text.secondary",
                                                "&:hover": { color: "error.main", bgcolor: "error.lighter" },
                                            }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Stack>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default CustomerTable;
