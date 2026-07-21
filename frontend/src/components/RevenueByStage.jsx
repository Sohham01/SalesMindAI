import { useMemo } from "react";
import { Box, Typography, Skeleton, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from "recharts";

const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f"];

function RevenueByStage({ stageRevenue, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    if (!stageRevenue?.length) return <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}><Typography color="text.secondary">No data yet</Typography></Box>;

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="stage" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                    <YAxis stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                        {stageRevenue.map((entry, index) => <Cell key={entry.stage} fill={chartColors[index % chartColors.length]} />)}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueByStage;
