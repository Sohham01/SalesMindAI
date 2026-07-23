import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { chartColors, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function RevenueByIndustry({ revenueByIndustry, loading, onFilter }) {
    const theme = useTheme();
    const { format: fmt, symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    const data = (revenueByIndustry || []).slice(0, 8);
    if (!data.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No industry data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} layout="vertical">
                    <defs>
                        {data.map((entry, i) => (
                            <linearGradient key={entry.industry} id={`indGrad-${i}`} x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor={chartColors[i % chartColors.length]} stopOpacity={0.8} />
                                <stop offset="100%" stopColor={chartColors[i % chartColors.length]} stopOpacity={1} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="industry" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} width={100} />
                    <Tooltip content={<CustomTooltip formatter={(v) => fmt(v)} />} />
                    <Bar dataKey="revenue" radius={[0, 6, 6, 0]} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {data.map((entry, i) => (
                            <Cell
                                key={entry.industry}
                                fill={`url(#indGrad-${i})`}
                                cursor="pointer"
                                onClick={() => onFilter && onFilter("industry", entry.industry, `Industry: ${entry.industry}`)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueByIndustry;
