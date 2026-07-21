import { useState, useCallback } from "react";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    Stepper,
    Step,
    StepLabel,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    LinearProgress,
    Chip,
    IconButton,
} from "@mui/material";
import {
    CloudUpload as UploadIcon,
    CheckCircle as CheckIcon,
    Error as ErrorIcon,
    Warning as WarningIcon,
    Close as CloseIcon,
    Download as DownloadIcon,
} from "@mui/icons-material";
import api from "../services/api";

const steps = ["Upload File", "Validate & Preview", "Confirm Import"];

const requiredColumns = ["Name", "Email"];
const optionalColumns = ["Company", "Phone", "City", "Industry", "Source", "Priority", "Stage", "Revenue"];

function ImportDialog({ open, onClose, onSuccess }) {
    const [activeStep, setActiveStep] = useState(0);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState("");
    const [importResult, setImportResult] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, []);

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (selectedFile) => {
        const validTypes = [
            "text/csv",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-excel",
        ];
        const validExtensions = [".csv", ".xlsx", ".xls"];
        const fileExtension = "." + selectedFile.name.split(".").pop().toLowerCase();

        if (!validExtensions.includes(fileExtension)) {
            setError("Invalid file format. Please upload a CSV or Excel file.");
            return;
        }

        setFile(selectedFile);
        setError("");
        setActiveStep(1);
        uploadAndPreview(selectedFile);
    };

    const uploadAndPreview = async (selectedFile) => {
        setLoading(true);
        setError("");
        try {
            const buffer = await selectedFile.arrayBuffer();
            const response = await api.post(
                "/customers/import",
                buffer,
                {
                    headers: {
                        "Content-Type": "application/octet-stream",
                    },
                    params: {
                        filename: selectedFile.name,
                    },
                }
            );
            setPreview(response.data);
            setActiveStep(1);
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to process file.");
            setActiveStep(0);
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async () => {
        if (!preview || !preview.validation_results) return;

        setImporting(true);
        setError("");
        try {
            const response = await api.post("/customers/import/confirm", {
                validation_results: preview.validation_results,
            });
            setImportResult(response.data);
            setActiveStep(2);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to import customers.");
        } finally {
            setImporting(false);
        }
    };

    const handleClose = () => {
        setFile(null);
        setPreview(null);
        setImportResult(null);
        setActiveStep(0);
        setError("");
        setLoading(false);
        setImporting(false);
        onClose();
    };

    const downloadErrorReport = () => {
        if (!preview?.validation_results) return;

        const errors = preview.validation_results.filter((r) => !r.valid);
        const csvContent = [
            ["Row", "Name", "Email", "Errors", "Warnings"],
            ...errors.map((r) => [
                r.row,
                r.data.get("name", ""),
                r.data.get("email", ""),
                r.errors.join("; "),
                r.warnings.join("; "),
            ]),
        ]
            .map((row) => row.join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "import_errors.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 2 }}>
                <Typography variant="h6" fontWeight={700}>
                    Import Customers
                </Typography>
                <IconButton onClick={handleClose} size="small">
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
                        {error}
                    </Alert>
                )}

                {activeStep === 0 && (
                    <Box>
                        <Paper
                            variant="outlined"
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            sx={{
                                p: 6,
                                textAlign: "center",
                                border: dragActive ? "2px dashed primary.main" : "2px dashed",
                                borderColor: dragActive ? "primary.main" : "divider",
                                bgcolor: dragActive ? "primary.lighter" : "background.paper",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                            }}
                        >
                            <UploadIcon sx={{ fontSize: 48, color: "primary.main", mb: 2 }} />
                            <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                                Drag & drop your file here
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                or click to browse (CSV, XLSX)
                            </Typography>
                            <Button variant="outlined" component="label" sx={{ borderRadius: 2 }}>
                                Choose File
                                <input type="file" hidden accept=".csv,.xlsx,.xls" onChange={handleFileInput} />
                            </Button>
                        </Paper>
                        <Box sx={{ mt: 3 }}>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                                Required columns
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                                {requiredColumns.map((col) => (
                                    <Chip key={col} label={col} size="small" color="error" variant="outlined" />
                                ))}
                            </Stack>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                                Optional columns
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {optionalColumns.map((col) => (
                                    <Chip key={col} label={col} size="small" color="default" variant="outlined" />
                                ))}
                            </Stack>
                        </Box>
                        <Box sx={{ mt: 3, textAlign: "center" }}>
                            <Button variant="text" startIcon={<DownloadIcon />} onClick={() => window.open("/customers/import/template", "_blank")}>
                                Download Import Template
                            </Button>
                        </Box>
                    </Box>
                )}

                {activeStep === 1 && preview && (
                    <Box>
                        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
                            <Paper sx={{ p: 2, flex: 1, textAlign: "center" }}>
                                <Typography variant="h4" fontWeight={700} color="primary">
                                    {preview.total_rows}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Total rows
                                </Typography>
                            </Paper>
                            <Paper sx={{ p: 2, flex: 1, textAlign: "center" }}>
                                <Typography variant="h4" fontWeight={700} color="success.main">
                                    {preview.valid_count}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Valid
                                </Typography>
                            </Paper>
                            <Paper sx={{ p: 2, flex: 1, textAlign: "center" }}>
                                <Typography variant="h4" fontWeight={700} color="error.main">
                                    {preview.invalid_count}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Invalid
                                </Typography>
                            </Paper>
                            <Paper sx={{ p: 2, flex: 1, textAlign: "center" }}>
                                <Typography variant="h4" fontWeight={700} color="warning.main">
                                    {preview.duplicates}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Duplicates
                                </Typography>
                            </Paper>
                        </Stack>

                        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                            Preview (first 10 rows)
                        </Typography>
                        <TableContainer component={Paper} variant="outlined" sx={{ mb: 2, maxHeight: 300 }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Row</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Email</TableCell>
                                        <TableCell>Company</TableCell>
                                        <TableCell>Errors</TableCell>
                                        <TableCell>Warnings</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {preview.validation_results.slice(0, 10).map((result, idx) => (
                                        <TableRow key={idx} hover>
                                            <TableCell>{result.row}</TableCell>
                                            <TableCell>{result.data.name || "—"}</TableCell>
                                            <TableCell>{result.data.email || "—"}</TableCell>
                                            <TableCell>{result.data.company || "—"}</TableCell>
                                            <TableCell>
                                                {result.errors.length > 0 ? (
                                                    <Chip
                                                        icon={<ErrorIcon />}
                                                        label={result.errors.length}
                                                        size="small"
                                                        color="error"
                                                        variant="outlined"
                                                    />
                                                ) : (
                                                    <CheckIcon color="success" fontSize="small" />
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {result.warnings.length > 0 ? (
                                                    <Chip
                                                        icon={<WarningIcon />}
                                                        label={result.warnings.length}
                                                        size="small"
                                                        color="warning"
                                                        variant="outlined"
                                                    />
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        —
                                                    </Typography>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {preview.invalid_count > 0 && (
                            <Button
                                variant="text"
                                startIcon={<DownloadIcon />}
                                onClick={downloadErrorReport}
                                sx={{ mb: 2 }}
                            >
                                Download Error Report
                            </Button>
                        )}
                    </Box>
                )}

                {activeStep === 2 && importResult && (
                    <Box sx={{ textAlign: "center", py: 4 }}>
                        <CheckIcon sx={{ fontSize: 64, color: "success.main", mb: 2 }} />
                        <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
                            Import Complete
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                            {importResult.imported} customers imported
                        </Typography>
                        <Stack direction="row" spacing={3} justifyContent="center">
                            <Paper sx={{ p: 2, minWidth: 120 }}>
                                <Typography variant="h5" fontWeight={700} color="success.main">
                                    {importResult.imported}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Imported
                                </Typography>
                            </Paper>
                            <Paper sx={{ p: 2, minWidth: 120 }}>
                                <Typography variant="h5" fontWeight={700} color="warning.main">
                                    {importResult.skipped}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Duplicates Skipped
                                </Typography>
                            </Paper>
                            <Paper sx={{ p: 2, minWidth: 120 }}>
                                <Typography variant="h5" fontWeight={700} color="error.main">
                                    {importResult.invalid}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Invalid Rows
                                </Typography>
                            </Paper>
                        </Stack>
                        <Box sx={{ mt: 3 }}>
                            <Typography variant="body2" color="text.secondary">
                                Success Rate:{" "}
                                {Math.round(
                                    (importResult.imported / (importResult.imported + importResult.skipped + importResult.invalid || 1)) * 100
                                )}
                                %
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={Math.round(
                                    (importResult.imported / (importResult.imported + importResult.skipped + importResult.invalid || 1)) * 100
                                )}
                                sx={{ mt: 1, height: 8, borderRadius: 4 }}
                            />
                        </Box>
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                {activeStep === 0 && (
                    <Button onClick={handleClose} sx={{ borderRadius: 2 }}>
                        Cancel
                    </Button>
                )}
                {activeStep === 1 && (
                    <>
                        <Button onClick={() => { setActiveStep(0); setFile(null); setPreview(null); }} sx={{ borderRadius: 2 }}>
                            Back
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleImport}
                            disabled={!preview || preview.valid_count === 0 || importing}
                            sx={{ borderRadius: 2 }}
                        >
                            {importing ? "Importing..." : `Import ${preview.valid_count} Valid Customers`}
                        </Button>
                    </>
                )}
                {activeStep === 2 && (
                    <Button variant="contained" onClick={handleClose} sx={{ borderRadius: 2 }}>
                        Done
                    </Button>
                )}
            </DialogActions>
            {loading && <LinearProgress />}
        </Dialog>
    );
}

export default ImportDialog;
