import { useMemo } from "react";
import { Box, Typography, Skeleton, useTheme } from "@mui/material";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
} from "recharts";

function TaskCompletionDonut({ tasks, loading }) {
    const theme = useTheme();
    const data = useMemo(() => {
        const completed = tasks.filter((t) => t.status === "Completed").length;
        const pending = tasks.filter((t) => t.status !== "Completed" && !(t.due_date && new Date(t.due_date) < new Date())).length;
        const overdue = tasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "Completed").length;
        const total = tasks.length || 1;
        return [
            { name: "Completed", value: completed, color: "#2e7d32" },
            { name: "Pending", value: pending, color: "#1976d2" },
            { name: "Overdue", value: overdue, color: "#d32f2f" },
        ];
    }, [tasks]);

    const total = data.reduce((sum, item) => sum + item.value, 0) || 1;

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" nameKey="name">
                        {data.map((entry, index) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
            <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", pointerEvents: "none" }}>
                <Typography variant="h5" fontWeight={700}>{Math.round((data[0]?.value || 0) / total * 100)}%</Typography>
                <Typography variant="caption" color="text.secondary">Done</Typography>
            </Box>
        </Box>
    );
}

export default TaskCompletionDonut;
