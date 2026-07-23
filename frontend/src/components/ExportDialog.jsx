import { useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel,
    Stack,
    Typography,
    CircularProgress,
    IconButton,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionIcon from "@mui/icons-material/Description";
import TableChartIcon from "@mui/icons-material/TableChart";
import api from "../services/api";
import { useToast } from "../contexts/ToastContext";

function ExportDialog({ open, onClose }) {
    const { addToast } = useToast();
    const [format, setFormat] = useState("csv");
    const [loading, setLoading] = useState(false);

    const handleExport = async () => {
        setLoading(true);
        try {
            const endpoint = format === "csv" ? "/customers/export/csv" : "/customers/export/xlsx";
            const response = await api.get(endpoint, { responseType: "blob" });
            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `customers_export.${format === "csv" ? "csv" : "xlsx"}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            addToast("Export downloaded successfully.", { severity: "success" });
            onClose();
        } catch (err) {
            addToast("Export failed. Please try again.", { severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormat("csv");
        setLoading(false);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Export Customers</Typography>
                <IconButton onClick={handleClose} size="small"><CloseIcon /></IconButton>
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Choose your preferred format to export your customer data.
                </Typography>
                <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1.5, display: "block" }}>
                    Export Format
                </FormLabel>
                <RadioGroup value={format} onChange={(e) => setFormat(e.target.value)}>
                    <Paper
                        variant="outlined"
                        onClick={() => setFormat("csv")}
                        sx={{
                            mb: 1.5,
                            borderRadius: 2,
                            border: (theme) => `2px solid ${format === "csv" ? theme.palette.primary.main : theme.palette.divider}`,
                            bgcolor: format === "csv" ? "primary.lighter" : "background.paper",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            "&:hover": { borderColor: "primary.main" },
                        }}
                    >
                        <FormControlLabel
                            value="csv"
                            control={<Radio />}
                            label={
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <DescriptionIcon color={format === "csv" ? "primary" : "disabled"} />
                                    <Box>
                                        <Typography fontWeight={600}>CSV</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Comma-separated, compatible with Excel & Google Sheets
                                        </Typography>
                                    </Box>
                                </Stack>
                            }
                            sx={{ p: 2, m: 0, width: "100%" }}
                        />
                    </Paper>
                    <Paper
                        variant="outlined"
                        onClick={() => setFormat("xlsx")}
                        sx={{
                            borderRadius: 2,
                            border: (theme) => `2px solid ${format === "xlsx" ? theme.palette.primary.main : theme.palette.divider}`,
                            bgcolor: format === "xlsx" ? "primary.lighter" : "background.paper",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            "&:hover": { borderColor: "primary.main" },
                        }}
                    >
                        <FormControlLabel
                            value="xlsx"
                            control={<Radio />}
                            label={
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <TableChartIcon color={format === "xlsx" ? "primary" : "disabled"} />
                                    <Box>
                                        <Typography fontWeight={600}>Excel (XLSX)</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Native Excel format with formatting preserved
                                        </Typography>
                                    </Box>
                                </Stack>
                            }
                            sx={{ p: 2, m: 0, width: "100%" }}
                        />
                    </Paper>
                </RadioGroup>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={handleClose} sx={{ borderRadius: 2, textTransform: "none" }}>Cancel</Button>
                <Button
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
                    onClick={handleExport}
                    disabled={loading}
                    sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                >
                    {loading ? "Exporting..." : "Export"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ExportDialog;
