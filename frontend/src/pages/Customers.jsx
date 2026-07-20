import { useEffect, useMemo, useState } from "react";
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import {
    Box,
    Button,
    Container,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CustomerTable from "../components/CustomerTable";
import CustomerForm from "../components/CustomerForm";
import CustomerDrawer from "../components/CustomerDrawer";
import api from "../services/api";

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [stage, setStage] = useState("All");
    const [formOpen, setFormOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const fetchCustomers = async () => {
        const response = await api.get("/customers/");
        setCustomers(response.data);
    };

    useEffect(() => {
        api.get("/customers/").then((response) => setCustomers(response.data));
    }, []);

    const visibleCustomers = useMemo(() => customers.filter((customer) => {
        const term = search.toLowerCase();
        const matchesSearch = [customer.name, customer.email, customer.company, customer.city]
            .filter(Boolean).some((value) => value.toLowerCase().includes(term));
        return matchesSearch && (stage === "All" || (customer.lead_status || "New") === stage);
    }), [customers, search, stage]);

    const saveCustomer = async (customer) => {
        if (editingCustomer) {
            await api.put(`/customers/${editingCustomer.id}`, customer);
        } else {
            await api.post("/customers/", customer);
        }
        setFormOpen(false);
        setEditingCustomer(null);
        fetchCustomers();
    };

    const deleteCustomer = async (id) => {
        if (!window.confirm("Delete this customer and all of their tasks and notes?")) return;
        await api.delete(`/customers/${id}`);
        if (selectedCustomer?.id === id) setSelectedCustomer(null);
        fetchCustomers();
    };

    const startEditing = (customer) => {
        setEditingCustomer(customer);
        setSelectedCustomer(null);
        setFormOpen(true);
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            <Sidebar />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Navbar />
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} sx={{ mb: 3 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>Customers</Typography>
                            <Typography color="text.secondary">Manage your sales relationships and follow-ups in one place.</Typography>
                        </Box>
                        <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditingCustomer(null); setFormOpen(true); }}>Add customer</Button>
                    </Stack>
                    <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 3 }}>
                        <TextField
                            fullWidth
                            placeholder="Search by name, company, city, or email"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
                        />
                        <TextField select label="Stage" value={stage} onChange={(event) => setStage(event.target.value)} sx={{ minWidth: 170 }}>
                            {["All", "New", "Contacted", "Qualified", "Proposal", "Won", "Lost"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                        </TextField>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{visibleCustomers.length} customer{visibleCustomers.length === 1 ? "" : "s"}</Typography>
                    <CustomerTable customers={visibleCustomers} onView={setSelectedCustomer} onEdit={startEditing} onDelete={deleteCustomer} />
                </Container>
            </Box>
            <CustomerForm open={formOpen} customer={editingCustomer} onClose={() => { setFormOpen(false); setEditingCustomer(null); }} onSubmit={saveCustomer} />
            <CustomerDrawer key={selectedCustomer?.id || "closed"} customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} onEdit={startEditing} />
        </Box>
    );
}

export default Customers;
