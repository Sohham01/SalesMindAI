import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, animationConfig } from "../config/chartTheme";

function CustomerGrowthChart({ customerGrowth, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!customerGrowth?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={customerGrowth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="newCustGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={palette.blue} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={palette.blue} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="activeCustGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={palette.green} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={palette.green} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} dx={-4} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        wrapperStyle={{ fontSize: "0.75rem", paddingTop: 8 }}
                        iconType="circle"
                        iconSize={8}
                    />
                    <Area
                        type="monotone"
                        dataKey="new"
                        stroke={palette.blue}
                        strokeWidth={2.5}
                        fill="url(#newCustGrad)"
                        dot={{ r: 3, fill: palette.blue, stroke: "#fff", strokeWidth: 1.5 }}
                        activeDot={{ r: 5, fill: palette.blue, stroke: "#fff", strokeWidth: 2 }}
                        name="New"
                        animationDuration={animationConfig.duration}
                        animationEasing={animationConfig.easing}
                    />
                    <Area
                        type="monotone"
                        dataKey="active"
                        stroke={palette.green}
                        strokeWidth={2.5}
                        fill="url(#activeCustGrad)"
                        dot={{ r: 3, fill: palette.green, stroke: "#fff", strokeWidth: 1.5 }}
                        activeDot={{ r: 5, fill: palette.green, stroke: "#fff", strokeWidth: 2 }}
                        name="Active"
                        animationDuration={animationConfig.duration}
                        animationEasing={animationConfig.easing}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default CustomerGrowthChart;
