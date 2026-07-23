import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { chartColors, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function RevenueBySource({ revenueBySource, loading, onFilter }) {
    const theme = useTheme();
    const { format: fmt, symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!revenueBySource?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No source revenue data</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueBySource} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        {revenueBySource.map((entry, i) => (
                            <linearGradient key={entry.name} id={`srcGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={chartColors[i % chartColors.length]} stopOpacity={1} />
                                <stop offset="100%" stopColor={chartColors[i % chartColors.length]} stopOpacity={0.6} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} dx={-4} />
                    <Tooltip content={<CustomTooltip formatter={(v) => fmt(v)} />} />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {revenueBySource.map((entry, i) => (
                            <Cell
                                key={entry.name}
                                fill={`url(#srcGrad-${i})`}
                                cursor="pointer"
                                onClick={() => onFilter && onFilter("source", entry.name, `Source: ${entry.name}`)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueBySource;
