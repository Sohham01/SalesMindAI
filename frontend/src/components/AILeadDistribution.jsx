import { useMemo } from "react";
import { Box, Skeleton, Stack, Chip, Typography, useTheme } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { leadColors, animationConfig } from "../config/chartTheme";

function AILeadDistribution({ pipeline, loading, onFilter }) {
    const theme = useTheme();
    const data = useMemo(() => {
        if (!pipeline) return [];
        return [
            { name: "Hot Leads", value: pipeline.hotLeads || 0, color: leadColors.Hot },
            { name: "Warm Leads", value: pipeline.warmLeads || 0, color: leadColors.Warm },
            { name: "Cold Leads", value: pipeline.coldLeads || 0, color: leadColors.Cold },
        ];
    }, [pipeline]);

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        {data.map((entry) => (
                            <linearGradient key={entry.name} id={`leadGrad-${entry.name}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                                <stop offset="100%" stopColor={entry.color} stopOpacity={0.6} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} dx={-4} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={48} animationDuration={animationConfig.duration} animationEasing={animationConfig.easing}>
                        {data.map((entry) => (
                            <Cell
                                key={entry.name}
                                fill={`url(#leadGrad-${entry.name})`}
                                cursor="pointer"
                                onClick={() => {
                                    if (!onFilter) return;
                                    if (entry.name === "Hot Leads") onFilter("stage", "Won", "Hot Leads (Won)");
                                    else if (entry.name === "Warm Leads") onFilter("stage", "Qualified", "Warm Leads (Qualified)");
                                    else onFilter("stage", "New", "Cold Leads (New)");
                                }}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1.5 }}>
                {data.map((item) => (
                    <Chip
                        key={item.name}
                        label={`${item.name}: ${item.value}`}
                        size="small"
                        sx={{
                            borderLeft: `3px solid ${item.color}`,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            bgcolor: `${item.color}10`,
                        }}
                    />
                ))}
            </Stack>
        </Box>
    );
}

export default AILeadDistribution;
