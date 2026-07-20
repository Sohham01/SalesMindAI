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
} from "@mui/material";

const statusColor = {
    Won: "success",
    Lost: "error",
    Qualified: "info",
    Proposal: "warning",
    Contacted: "secondary",
};

function CustomerTable({ customers, onDelete, onEdit, onView }) {
    return (
        <TableContainer component={Paper}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Customer</TableCell>
                        <TableCell>Company</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Stage</TableCell>
                        <TableCell>Priority</TableCell>
                        <TableCell>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {customers.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 5, color: "text.secondary" }}>
                                No customers match your filters.
                            </TableCell>
                        </TableRow>
                    )}
                    {customers.map((customer) => (
                        <TableRow key={customer.id} hover>
                            <TableCell>
                                <Button
                                    color="inherit"
                                    sx={{ justifyContent: "flex-start", px: 0, fontWeight: 600, textTransform: "none" }}
                                    onClick={() => onView?.(customer)}
                                >
                                    {customer.name}
                                </Button>
                                <br />
                                <small>{customer.city || "No city"}</small>
                            </TableCell>
                            <TableCell>{customer.company || "—"}</TableCell>
                            <TableCell>{customer.email}</TableCell>
                            <TableCell>
                                <Chip
                                    size="small"
                                    label={customer.lead_status || "New"}
                                    color={statusColor[customer.lead_status] || "default"}
                                />
                            </TableCell>
                            <TableCell>{customer.priority || "—"}</TableCell>
                            <TableCell>
                                <Stack direction="row" spacing={1}>
                                    <Button onClick={() => onView?.(customer)}>View</Button>
                                    <Button variant="outlined" onClick={() => onEdit(customer)}>Edit</Button>
                                    <Button color="error" onClick={() => onDelete(customer.id)}>Delete</Button>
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
