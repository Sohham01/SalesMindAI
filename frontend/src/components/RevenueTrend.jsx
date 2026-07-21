import { useMemo } from "react";
import { Box, Typography, Skeleton, ToggleButtonGroup, ToggleButton, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

function RevenueTrend({ data, loading, range, onRangeChange }) {
    const theme = useTheme();

    const xKey = range === "30D" ? "date" : range === "Q" ? "quarter" : range === "1Y" ? "year" : "month";

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
                <ToggleButtonGroup size="small" value={range} exclusive onChange={onRangeChange} sx={{ "& .MuiToggleButton-root": { py: 0.25, px: 1, fontSize: "0.7rem", border: `1px solid ${theme.palette.divider}` }, "& .Mui-selected": { bgcolor: "primary.main", color: "primary.contrastText" } }}>
                    <ToggleButton value="30D">30D</ToggleButton>
                    <ToggleButton value="6M">6M</ToggleButton>
                    <ToggleButton value="Q">Q</ToggleButton>
                    <ToggleButton value="1Y">1Y</ToggleButton>
                </ToggleButtonGroup>
            </Box>
            <Box sx={{ height: { xs: 250, md: 280 } }}>
                {loading ? (
                    <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} />
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                            <XAxis dataKey={xKey} stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                            <YAxis tickFormatter={(v) => `$${v / 1000}k`} stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={3} dot={{ r: 3 }} />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </Box>
        </Box>
    );
}

export default RevenueTrend;
