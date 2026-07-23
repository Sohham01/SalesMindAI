import { useEffect, useMemo, useState } from "react";
import { Add as AddIcon, Search as SearchIcon, Upload as UploadIcon, Download as DownloadIcon } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    InputAdornment,
    MenuItem,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CustomerTable from "../components/CustomerTable";
import CustomerForm from "../components/CustomerForm";
import CustomerDrawer from "../components/CustomerDrawer";
import ImportDialog from "../components/ImportDialog";
import ExportDialog from "../components/ExportDialog";
import SearchModal from "../components/SearchModal";
import api from "../services/api";
import { useToast } from "../contexts/ToastContext";
import { useDebounce } from "../hooks/useDebounce";

function Customers() {
    const { addToast } = useToast();
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 300);
    const [stage, setStage] = useState("All");
    const [formOpen, setFormOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: "" });
    const [importOpen, setImportOpen] = useState(false);
    const [exportOpen, setExportOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await api.get("/customers/");
            setCustomers(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to load customers.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const visibleCustomers = useMemo(() => {
        if (!Array.isArray(customers)) return [];
        const term = debouncedSearch.toLowerCase();
        return customers.filter((customer) => {
            const matchesSearch = [customer.name, customer.email, customer.company, customer.city]
                .filter(Boolean).some((value) => value.toLowerCase().includes(term));
            return matchesSearch && (stage === "All" || (customer.lead_status || "New") === stage);
        });
    }, [customers, debouncedSearch, stage]);

    const saveCustomer = async (customer) => {
        try {
            if (editingCustomer) {
                await api.put(`/customers/${editingCustomer.id}`, customer);
                addToast("Customer updated successfully.", { severity: "success" });
            } else {
                await api.post("/customers/", customer);
                addToast("Customer created successfully.", { severity: "success" });
            }
            setFormOpen(false);
            setEditingCustomer(null);
            await fetchCustomers();
        } catch (err) {
            addToast(err.response?.data?.detail || "Failed to save customer.", { severity: "error" });
        }
    };

    const confirmDelete = async () => {
        if (!deleteDialog.id) return;
        try {
            await api.delete(`/customers/${deleteDialog.id}`);
            addToast("Customer deleted successfully.", { severity: "success" });
            if (selectedCustomer?.id === deleteDialog.id) setSelectedCustomer(null);
            await fetchCustomers();
        } catch {
            setError("Failed to delete customer.");
            addToast("Failed to delete customer.", { severity: "error" });
        } finally {
            setDeleteDialog({ open: false, id: null, name: "" });
        }
    };

    const startEditing = (customer) => {
        setEditingCustomer(customer);
        setSelectedCustomer(null);
        setFormOpen(true);
    };

    const stageCounts = useMemo(() => {
        const counts = { All: customers.length };
        customers.forEach((c) => {
            const s = c.lead_status || "New";
            counts[s] = (counts[s] || 0) + 1;
        });
        return counts;
    }, [customers]);

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar onSearchClick={() => setSearchOpen(true)} />
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>{error}</Alert>}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 3, justifyContent: "space-between", alignItems: { sm: "center" } }}>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>Customers</Typography>
                            <Typography variant="body2" color="text.secondary">Manage your sales relationships and follow-ups in one place.</Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<UploadIcon />}
                                onClick={() => setImportOpen(true)}
                                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                            >
                                Import
                            </Button>
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<DownloadIcon />}
                                onClick={() => setExportOpen(true)}
                                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                            >
                                Export
                            </Button>
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={<AddIcon />}
                                onClick={() => { setEditingCustomer(null); setFormOpen(true); }}
                                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                            >
                                New Customer
                            </Button>
                        </Stack>
                    </Stack>
                    <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 3 }}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Search by name, company, city, or email..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        />
                        <TextField
                            select
                            size="small"
                            label="Stage"
                            value={stage}
                            onChange={(event) => setStage(event.target.value)}
                            sx={{ minWidth: 160, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                        >
                            {["All", "New", "Lead", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"].map((item) => (
                                <MenuItem key={item} value={item}>
                                    <Stack direction="row" justifyContent="space-between" sx={{ width: "100%" }}>
                                        <span>{item}</span>
                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                                            {stageCounts[item] || 0}
                                        </Typography>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        {loading ? (
                            <Skeleton variant="text" width={120} />
                        ) : (
                            <>{visibleCustomers.length} customer{visibleCustomers.length === 1 ? "" : "s"}{stage !== "All" ? ` in ${stage}` : ""}</>
                        )}
                    </Typography>
                    {loading ? (
                        <Stack spacing={1}>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2 }} />
                            ))}
                        </Stack>
                    ) : (
                        <CustomerTable
                            customers={visibleCustomers}
                            onView={setSelectedCustomer}
                            onEdit={startEditing}
                            onDelete={(id) => { const c = customers.find((x) => x.id === id); setDeleteDialog({ open: true, id, name: c?.name || "" }); }}
                        />
                    )}
                </Container>
            </Box>
            <CustomerForm open={formOpen} customer={editingCustomer} onClose={() => { setFormOpen(false); setEditingCustomer(null); }} onSubmit={saveCustomer} />
            <CustomerDrawer key={selectedCustomer?.id || "closed"} customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} onEdit={startEditing} />
            <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null, name: "" })}>
                <DialogTitle>Delete customer</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete "{deleteDialog.name}" and all of their tasks and notes? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({ open: false, id: null, name: "" })}>Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
            </Dialog>
            <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onSuccess={fetchCustomers} />
            <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />
            <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Box>
    );
}

export default Customers;
