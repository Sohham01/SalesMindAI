import { Box, Paper, Stack, Typography, useTheme } from "@mui/material";

function CustomTooltip({ active, payload, label, formatter }) {
    const theme = useTheme();

    if (!active || !payload || !payload.length) return null;

    return (
        <Paper
            elevation={0}
            sx={{
                bgcolor: theme.palette.mode === "dark" ? "rgba(26,29,39,0.95)" : "rgba(255,255,255,0.95)",
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                p: 1.5,
                minWidth: 150,
                backdropFilter: "blur(12px)",
                boxShadow: theme.shadows[4],
            }}
        >
            {label && (
                <Typography
                    variant="caption"
                    sx={{
                        mb: 0.75,
                        display: "block",
                        fontWeight: 700,
                        color: "text.secondary",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        fontSize: "0.65rem",
                    }}
                >
                    {label}
                </Typography>
            )}
            <Stack spacing={0.75}>
                {payload.map((entry, index) => (
                    <Stack key={index} direction="row" spacing={1} alignItems="center">
                        <Box
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: entry.color,
                                flexShrink: 0,
                                boxShadow: `0 0 6px ${entry.color}40`,
                            }}
                        />
                        <Typography variant="body2" color="text.secondary" sx={{ flex: 1, fontSize: "0.8rem" }}>
                            {entry.name}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ fontSize: "0.85rem" }}>
                            {formatter ? formatter(entry.value, entry.name) : entry.value?.toLocaleString?.() ?? entry.value}
                        </Typography>
                    </Stack>
                ))}
            </Stack>
        </Paper>
    );
}

export default CustomTooltip;
