import { Box, Skeleton, Stack, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { palette, animationConfig } from "../config/chartTheme";
import { useCurrencyFormatter } from "../hooks/useCurrencyFormatter";

function RevenueForecast({ revenueForecast, stageRevenue, loading, onFilter }) {
    const theme = useTheme();
    const { format: fmt, symbol } = useCurrencyFormatter();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    const data = (stageRevenue || []).filter((s) => s.stage !== "Won" && s.stage !== "Lost" && s.revenue > 0);
    if (!data.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No pipeline revenue to forecast</Typography>
            </Box>
        );
    const totalProjected = revenueForecast || 0;
    const wonRevenue = (stageRevenue || []).find((s) => s.stage === "Won")?.revenue || 0;

    return (
        <Box>
            <Stack direction="row" spacing={3} sx={{ mb: 2 }}>
                <Box>
                    <Typography variant="caption" color="text.secondary">Weighted Forecast</Typography>
                    <Typography variant="h5" fontWeight={700} color="primary.main">
                        {fmt(totalProjected)}
                    </Typography>
                </Box>
                <Box>
                    <Typography variant="caption" color="text.secondary">Closed Won</Typography>
                    <Typography variant="h5" fontWeight={700} color="success.main">
                        {fmt(wonRevenue)}
                    </Typography>
                </Box>
            </Stack>
            <Box sx={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={palette.indigo} stopOpacity={0.3} />
                                <stop offset="100%" stopColor={palette.indigo} stopOpacity={0.02} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                        <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`} dx={-4} />
                        <Tooltip content={<CustomTooltip formatter={(v) => fmt(v)} />} />
                        <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke={palette.indigo}
                            strokeWidth={2.5}
                            fill="url(#forecastGrad)"
                            dot={false}
                            activeDot={{
                                r: 5,
                                fill: palette.indigo,
                                stroke: "#fff",
                                strokeWidth: 2,
                                cursor: onFilter ? "pointer" : "default",
                                onClick: (e, payload) => {
                                    if (onFilter && payload && payload.payload && payload.payload.stage) {
                                        onFilter("stage", payload.payload.stage, `Stage: ${payload.payload.stage}`);
                                    }
                                },
                            }}
                            animationDuration={animationConfig.duration}
                            animationEasing={animationConfig.easing}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                Weighted by stage probability: New 10%, Lead 20%, Contacted 35%, Qualified 50%, Proposal 65%, Negotiation 80%
            </Typography>
        </Box>
    );
}

export default RevenueForecast;
