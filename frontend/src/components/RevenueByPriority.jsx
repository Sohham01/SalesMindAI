import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

const priorityColors = {
    High: palette.red,
    Medium: palette.orange,
    Low: palette.blue,
};

function RevenueByPriority({ revenueByPriority, loading, onFilter }) {
    const theme = useTheme();
    const { format: fmt, symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    const data = revenueByPriority || [];
    if (!data.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No priority data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        {data.map((entry) => (
                            <linearGradient key={entry.priority} id={`priGrad-${entry.priority}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={priorityColors[entry.priority] || palette.blue} stopOpacity={1} />
                                <stop offset="100%" stopColor={priorityColors[entry.priority] || palette.blue} stopOpacity={0.5} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="priority" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} dx={-4} />
                    <Tooltip content={<CustomTooltip formatter={(v) => fmt(v)} />} />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {data.map((entry) => (
                            <Cell
                                key={entry.priority}
                                fill={`url(#priGrad-${entry.priority})`}
                                cursor="pointer"
                                onClick={() => onFilter && onFilter("priority", entry.priority, `Priority: ${entry.priority}`)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueByPriority;
