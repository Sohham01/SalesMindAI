import { Box, Stack, Typography, Skeleton, useTheme } from "@mui/material";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import CustomTooltip from "./CustomTooltip";
import { taskColors, animationConfig } from "../config/chartTheme";

function TaskStatusDistribution({ taskCompletion, loading, onFilter }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!taskCompletion)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No data yet</Typography>
            </Box>
        );

    const data = [
        { name: "Completed", value: taskCompletion.completed || 0, color: taskColors.Completed },
        { name: "Pending", value: taskCompletion.pending || 0, color: taskColors.Pending },
        { name: "Overdue", value: taskCompletion.overdue || 0, color: taskColors.Overdue },
    ].filter((item) => item.value > 0);

    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <Box sx={{ height: 280, position: "relative", cursor: onFilter ? "pointer" : "default" }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <defs>
                        <linearGradient id="statusGrad1" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Completed} />
                            <stop offset="100%" stopColor="#43a047" />
                        </linearGradient>
                        <linearGradient id="statusGrad2" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Pending} />
                            <stop offset="100%" stopColor="#1e88e5" />
                        </linearGradient>
                        <linearGradient id="statusGrad3" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={taskColors.Overdue} />
                            <stop offset="100%" stopColor="#e53935" />
                        </linearGradient>
                    </defs>
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        cx="50%"
                        cy="50%"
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
                            <Cell key={entry.name} fill={`url(#statusGrad${index + 1})`} cursor="pointer" />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                </PieChart>
            </ResponsiveContainer>
            {total > 0 && (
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
                        {total}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                        Total
                    </Typography>
                </Box>
            )}
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                {data.map((item) => (
                    <Stack key={item.name} direction="row" spacing={0.5} alignItems="center">
                        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                            {item.name} ({item.value})
                        </Typography>
                    </Stack>
                ))}
            </Stack>
        </Box>
    );
}

export default TaskStatusDistribution;
