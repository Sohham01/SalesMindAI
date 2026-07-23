import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, stageColors, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function RevenueByStage({ stageRevenue, loading, onFilter }) {
    const theme = useTheme();
    const { format: fmt, symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!stageRevenue?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No stage revenue data</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageRevenue} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        {stageRevenue.map((entry) => (
                            <linearGradient key={entry.stage} id={`stageGrad-${entry.stage}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={stageColors[entry.stage] || palette.blue} stopOpacity={1} />
                                <stop offset="100%" stopColor={stageColors[entry.stage] || palette.blue} stopOpacity={0.6} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} dx={-4} />
                    <Tooltip content={<CustomTooltip formatter={(v) => fmt(v)} />} />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {stageRevenue.map((entry) => (
                            <Cell
                                key={entry.stage}
                                fill={`url(#stageGrad-${entry.stage})`}
                                cursor="pointer"
                                onClick={() => onFilter && onFilter("stage", entry.stage, `Stage: ${entry.stage}`)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueByStage;
