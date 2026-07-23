import { useMemo } from "react";
import { Box, Skeleton, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { chartColors, animationConfig } from "../config/chartTheme";

function CustomerDistribution({ data, loading, title = "Customer Distribution", onFilter }) {
    const theme = useTheme();
    const chartData = useMemo(() => (data || []).slice(0, 10), [data]);

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!chartData.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Box color="text.secondary">No data yet</Box>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                    <defs>
                        {chartData.map((_, i) => (
                            <linearGradient key={i} id={`distGrad-${i}`} x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor={chartColors[i % chartColors.length]} stopOpacity={0.7} />
                                <stop offset="100%" stopColor={chartColors[i % chartColors.length]} stopOpacity={1} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} />
                    <YAxis dataKey="city" type="category" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} width={90} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="customers" radius={[0, 6, 6, 0]} barSize={18} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={entry.city}
                                fill={`url(#distGrad-${index})`}
                                cursor="pointer"
                                onClick={() => onFilter && onFilter("city", entry.city, `City: ${entry.city}`)}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default CustomerDistribution;
