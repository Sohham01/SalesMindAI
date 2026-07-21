import { useMemo } from "react";
import { Box, Typography, Skeleton, Chip, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f"];

function CustomerGrowthChart({ customerGrowth, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    if (!customerGrowth?.length) return <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}><Typography color="text.secondary">No data yet</Typography></Box>;

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={customerGrowth}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="month" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                    <YAxis stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
                    <Line type="monotone" dataKey="new" stroke="#1976d2" strokeWidth={2} dot={{ r: 3 }} name="New" />
                    <Line type="monotone" dataKey="active" stroke="#2e7d32" strokeWidth={2} dot={{ r: 3 }} name="Active" />
                </LineChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default CustomerGrowthChart;
