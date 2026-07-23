import { useMemo } from "react";
import { Box, Typography, Skeleton, useTheme } from "@mui/material";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { taskColors, animationConfig } from "../config/chartTheme";

function TaskCompletionDonut({ tasks, loading, onFilter }) {
    const theme = useTheme();
    const data = useMemo(() => {
        const completed = tasks.filter((t) => t.status === "Completed").length;
        const pending = tasks.filter(
            (t) => t.status !== "Completed" && !(t.due_date && new Date(t.due_date) < new Date())
        ).length;
        const overdue = tasks.filter(
            (t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "Completed"
        ).length;
        return [
            { name: "Completed", value: completed, color: taskColors.Completed },
            { name: "Pending", value: pending, color: taskColors.Pending },
            { name: "Overdue", value: overdue, color: taskColors.Overdue },
        ].filter((d) => d.value > 0);
    }, [tasks]);

    const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
    const pct = Math.round(((data[0]?.value || 0) / total) * 100);

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ height: 280, position: "relative", cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <defs>
                        <linearGradient id="donutGrad1" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Completed} />
                            <stop offset="100%" stopColor="#43a047" />
                        </linearGradient>
                        <linearGradient id="donutGrad2" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Pending} />
                            <stop offset="100%" stopColor="#1e88e5" />
                        </linearGradient>
                        <linearGradient id="donutGrad3" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Overdue} />
                            <stop offset="100%" stopColor="#e53935" />
                        </linearGradient>
                    </defs>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        nameKey="name"
                        stroke="none"
                        animationDuration={animationConfig.duration}
                        animationEasing={animationConfig.easing}
                        onClick={(entry) => {
                            if (onFilter && entry && entry.name) {
                                onFilter("taskStatus", entry.name, `Tasks: ${entry.name}`);
                            }
                        }}
                    >
                        {data.map((entry, index) => (
                            <Cell
                                key={entry.name}
                                fill={`url(#donutGrad${index + 1})`}
                                cursor="pointer"
                            />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                </PieChart>
            </ResponsiveContainer>
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                    pointerEvents: "none",
                }}
            >
                <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1 }}>
                    {pct}%
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                    Done
                </Typography>
            </Box>
        </Box>
    );
}

export default TaskCompletionDonut;
