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

const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f", "#5c6bc0", "#ef5350", "#66bb6a", "#ffa726"];

function CustomerDistribution({ data, loading, title = "Customer Distribution" }) {
    const theme = useTheme();
    const chartData = useMemo(() => (data || []).slice(0, 10), [data]);

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    if (!chartData.length) return <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}><Typography color="text.secondary">No data yet</Typography></Box>;

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} />
                    <YAxis dataKey={title.includes("City") ? "city" : title.includes("Industry") ? "industry" : "source"} type="category" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} width={90} />
                    <Tooltip />
                    <Bar dataKey="customers" radius={[0, 4, 4, 0]} barSize={16}>
                        {chartData.map((entry, index) => <Cell key={entry.city || entry.industry || entry.source} fill={chartColors[index % chartColors.length]} />)}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default CustomerDistribution;
