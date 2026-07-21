import { useMemo } from "react";
import { Box, Typography, Skeleton, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

const chartColors = ["#1976d2", "#7b1fa2", "#0288d1", "#ed6c02", "#2e7d32", "#d32f2f"];

function SalesPipelineFunnel({ pipeline, loading }) {
    const theme = useTheme();
    const data = useMemo(() => {
        if (!pipeline) return [];
        return pipeline.map((entry, index) => ({
            stage: entry.stage,
            customers: entry.customers,
            fill: chartColors[index % chartColors.length],
            max: Math.max(...pipeline.map((p) => p.customers), 1),
        }));
    }, [pipeline]);

    if (loading) {
        return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    }

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} />
                    <YAxis dataKey="stage" type="category" stroke={theme.palette.text.secondary} tick={{ fill: theme.palette.text.secondary, fontSize: 11 }} width={90} />
                    <Tooltip cursor={{ fill: "transparent" }} />
                    <Bar dataKey="customers" radius={[0, 4, 4, 0]} barSize={18}>
                        {data.map((entry, index) => (
                            <Cell key={entry.stage} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    );
}

export default SalesPipelineFunnel;
