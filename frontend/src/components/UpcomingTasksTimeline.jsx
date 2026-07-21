import { useMemo } from "react";
import { Box, Typography, Skeleton, Chip, useTheme } from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";

function UpcomingTasksTimeline({ groupedUpcoming, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    if (!groupedUpcoming || Object.keys(groupedUpcoming).length === 0) return <Box sx={{ py: 6, textAlign: "center" }}><Typography color="text.secondary">No upcoming tasks</Typography></Box>;

    const order = ["Today", "Tomorrow", ...Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + 2 + i);
        return d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    })];

    const entries = Object.entries(groupedUpcoming).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));

    return (
        <Box sx={{ maxHeight: 340, overflow: "auto" }}>
            {entries.map(([day, dayTasks]) => (
                <Box key={day} sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        {day}
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                        {dayTasks.map((task) => {
                            const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "Completed";
                            return (
                                <Box key={task.id} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.75, px: 1, borderRadius: 1, "&:hover": { bgcolor: "action.hover" } }}>
                                    <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: isOverdue ? "error.main" : "primary.main", flexShrink: 0 }} />
                                    <Typography variant="body2" sx={{ flex: 1, fontSize: "0.85rem" }}>{task.title}</Typography>
                                    <Chip label={task.task_type} size="small" sx={{ fontSize: "0.65rem", height: 20 }} />
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}

export default UpcomingTasksTimeline;
