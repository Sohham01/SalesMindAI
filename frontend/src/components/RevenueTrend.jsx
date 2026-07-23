import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function RevenueTrend({ data, loading, onFilter }) {
    const theme = useTheme();
    const { symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!data?.length)
        return (
            <Box sx={{ height: { xs: 260, md: 300 }, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No revenue data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: { xs: 260, md: 300 }, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={palette.blue} stopOpacity={0.35} />
                            <stop offset="95%" stopColor={palette.blue} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                        tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`}
                        dx={-4}
                    />
                    <Tooltip content={<CustomTooltip formatter={(v) => `${symbol}${Number(v).toLocaleString()}`} />} />
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke={palette.blue}
                        strokeWidth={3}
                        fill="url(#revenueGrad)"
                        dot={false}
                        activeDot={{
                            r: 6,
                            fill: palette.blue,
                            stroke: "#fff",
                            strokeWidth: 2,
                            cursor: onFilter ? "pointer" : "default",
                            onClick: (e, payload) => {
                                if (onFilter && payload && payload.payload && payload.payload.date) {
                                    onFilter("month", payload.payload.date, `Month: ${payload.payload.date}`);
                                }
                            },
                        }}
                        animationDuration={animationConfig.duration}
                        animationEasing={animationConfig.easing}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default RevenueTrend;
