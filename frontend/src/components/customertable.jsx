import {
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
    useTheme,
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
};

const priorityColor = {
    High: "error",
    Medium: "warning",
    Low: "default",
};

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
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Customer</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Company</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Email</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Stage</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "text.secondary" }}>Priority</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "text.secondary" }}>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {customers.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 8, color: "text.secondary" }}>
                                No customers match your filters.
                            </TableCell>
                        </TableRow>
                    )}
                    {customers.map((customer) => (
                        <TableRow 
                            key={customer.id} 
                            hover
                            sx={{ 
                                transition: "background-color 0.2s ease",
                                "&:hover": {
                                    bgcolor: "action.hover",
                                },
                            }}
                        >
                            <TableCell>
                                <Button
                                    color="inherit"
                                    sx={{ 
                                        justifyContent: "flex-start", 
                                        px: 0, 
                                        fontWeight: 600, 
                                        textTransform: "none",
                                        "&:hover": {
                                            bgcolor: "transparent",
                                            textDecoration: "underline",
                                        },
                                    }}
                                    onClick={() => onView?.(customer)}
                                >
                                    {customer.name}
                                </Button>
                                <Typography 
                                    variant="body2" 
                                    color="text.secondary"
                                    sx={{ mt: 0.25 }}
                                >
                                    {customer.city || "No city"}
                                </Typography>
                            </TableCell>
                            <TableCell>{customer.company || "—"}</TableCell>
                            <TableCell>{customer.email}</TableCell>
                            <TableCell>
                                <Chip
                                    size="small"
                                    label={customer.lead_status || "New"}
                                    color={statusColor[customer.lead_status] || "default"}
                                    sx={{ fontWeight: 500 }}
                                />
                            </TableCell>
                            <TableCell>
                                {customer.priority ? (
                                    <Chip
                                        size="small"
                                        label={customer.priority}
                                        color={priorityColor[customer.priority] || "default"}
                                        variant="outlined"
                                        sx={{ fontWeight: 500 }}
                                    />
                                ) : (
                                    <Typography variant="body2" color="text.secondary">—</Typography>
                                )}
                            </TableCell>
                            <TableCell align="right">
                                <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                    <Tooltip title="View">
                                        <IconButton 
                                            size="small"
                                            onClick={() => onView?.(customer)}
                                            sx={{ 
                                                color: "primary.main",
                                                "&:hover": { bgcolor: "primary.lighter" }
                                            }}
                                        >
                                            <VisibilityIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Edit">
                                        <IconButton 
                                            size="small"
                                            onClick={() => onEdit(customer)}
                                            sx={{ 
                                                color: "info.main",
                                                "&:hover": { bgcolor: "info.lighter" }
                                            }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton 
                                            size="small"
                                            onClick={() => onDelete(customer.id)}
                                            sx={{ 
                                                color: "error.main",
                                                "&:hover": { bgcolor: "error.lighter" }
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
