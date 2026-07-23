import { Box, Skeleton, Stack, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function WonLostTrend({ wonLostTrend, loading, onFilter }) {
    const theme = useTheme();
    const { symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!wonLostTrend?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={wonLostTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="wonGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={palette.green} stopOpacity={0.3} />
                            <stop offset="100%" stopColor={palette.green} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="lostGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={palette.red} stopOpacity={0.25} />
                            <stop offset="100%" stopColor={palette.red} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} dx={-4} />
                    <Tooltip content={<CustomTooltip formatter={(v) => `${symbol}${Number(v).toLocaleString()}`} />} />
                    <Legend
                        verticalAlign="top"
                        align="right"
                        wrapperStyle={{ fontSize: 12, paddingBottom: 8 }}
                        formatter={(value) => <span style={{ color: theme.palette.text.secondary, fontWeight: 600 }}>{value}</span>}
                    />
                    <Area
                        type="monotone"
                        dataKey="won"
                        name="Won"
                        stroke={palette.green}
                        strokeWidth={2.5}
                        fill="url(#wonGrad)"
                        dot={false}
                        activeDot={{
                            r: 5,
                            fill: palette.green,
                            stroke: "#fff",
                            strokeWidth: 2,
                            cursor: onFilter ? "pointer" : "default",
                            onClick: (e, payload) => {
                                if (onFilter && payload && payload.payload && payload.payload.month) {
                                    onFilter("month", payload.payload.month, `Month: ${payload.payload.month}`);
                                }
                            },
                        }}
                        animationDuration={animationConfig.duration}
                        animationEasing={animationConfig.easing}
                    />
                    <Area
                        type="monotone"
                        dataKey="lost"
                        name="Lost"
                        stroke={palette.red}
                        strokeWidth={2}
                        fill="url(#lostGrad)"
                        strokeDasharray="5 3"
                        dot={false}
                        activeDot={{
                            r: 5,
                            fill: palette.red,
                            stroke: "#fff",
                            strokeWidth: 2,
                            cursor: onFilter ? "pointer" : "default",
                            onClick: (e, payload) => {
                                if (onFilter && payload && payload.payload && payload.payload.month) {
                                    onFilter("month", payload.payload.month, `Month: ${payload.payload.month}`);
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

export default WonLostTrend;
