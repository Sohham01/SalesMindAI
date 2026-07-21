import { useThemeMode } from "../contexts/ThemeContext";
import {
    Box,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

function CustomTooltip({ active, payload, label, formatter }) {
    const { mode } = useThemeMode();
    const isDark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (!active || !payload || !payload.length) {
        return null;
    }

    return (
        <Paper
            elevation={8}
            sx={{
                bgcolor: isDark ? "#1e1e1e" : "#ffffff",
                border: isDark ? "1px solid #333" : "1px solid #e0e0e0",
                borderRadius: 2,
                p: 1.5,
                minWidth: 140,
            }}
        >
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 600 }}>
                {label}
            </Typography>
            <Stack spacing={0.5}>
                {payload.map((entry, index) => (
                    <Stack key={index} direction="row" spacing={1} alignItems="center">
                        <Box
                            sx={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                bgcolor: entry.color,
                                flexShrink: 0,
                            }}
                        />
                        <Typography variant="body2" color="text.primary">
                            {entry.name}:
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="text.primary">
                            {formatter ? formatter(entry.value, entry.name) : entry.value}
                        </Typography>
                    </Stack>
                ))}
            </Stack>
        </Paper>
    );
}

export default CustomTooltip;
