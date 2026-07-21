import { useMemo } from "react";
import { Box, Typography, Skeleton, Stack, Chip, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from "recharts";

const chartColors = ["#d32f2f", "#ed6c02", "#1976d2"];

function AILeadDistribution({ pipeline, loading }) {
    const theme = useTheme();
    const data = useMemo(() => {
        if (!pipeline) return [];
        return [
            { name: "Hot Leads", value: pipeline.hotLeads || 0, color: "#d32f2f" },
            { name: "Warm Leads", value: pipeline.warmLeads || 0, color: "#ed6c02" },
            { name: "Cold Leads", value: pipeline.coldLeads || 0, color: "#1976d2" },
        ];
    }, [pipeline]);

    const total = data.reduce((sum, item) => sum + item.value, 0) || 1;

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="name" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                    <YAxis stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {data.map((entry, index) => <Cell key={entry.name} fill={entry.color} />)}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                {data.map((item) => (
                    <Chip key={item.name} label={`${item.name}: ${item.value}`} size="small" sx={{ borderLeft: `3px solid ${item.color}`, fontSize: "0.7rem" }} />
                ))}
            </Stack>
        </Box>
    );
}

export default AILeadDistribution;
