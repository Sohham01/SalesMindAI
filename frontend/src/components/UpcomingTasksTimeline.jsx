import { Box, Typography, Skeleton, Chip, useTheme } from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import ScheduleIcon from "@mui/icons-material/Schedule";
import { palette } from "../config/chartTheme";

function UpcomingTasksTimeline({ groupedUpcoming, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!groupedUpcoming || Object.keys(groupedUpcoming).length === 0)
        return (
            <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography color="text.secondary">No upcoming tasks</Typography>
            </Box>
        );

    const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    const order = [today];

    const entries = Object.entries(groupedUpcoming).sort((a, b) => {
        const ai = order.indexOf(a[0]);
        const bi = order.indexOf(b[0]);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

    return (
        <Box sx={{ maxHeight: 360, overflow: "auto" }}>
            {entries.map(([day, dayTasks]) => {
                const isToday = day === today;
                return (
                    <Box key={day} sx={{ mb: 2 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                                fontSize: "0.7rem",
                                color: isToday ? "primary.main" : "text.secondary",
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                            }}
                        >
                            {isToday && (
                                <Box
                                    sx={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: "50%",
                                        bgcolor: "primary.main",
                                    }}
                                />
                            )}
                            {day}
                        </Typography>
                        <Box sx={{ mt: 0.75 }}>
                            {dayTasks.map((task) => {
                                const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "Completed";
                                return (
                                    <Box
                                        key={task.id}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1,
                                            py: 0.75,
                                            px: 1,
                                            borderRadius: 2,
                                            transition: "background 0.15s",
                                            "&:hover": { bgcolor: "action.hover" },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: "50%",
                                                bgcolor: isOverdue ? "error.main" : "primary.main",
                                                flexShrink: 0,
                                                boxShadow: isOverdue ? `0 0 6px ${palette.red}50` : "none",
                                            }}
                                        />
                                        <Typography variant="body2" sx={{ flex: 1, fontSize: "0.85rem", fontWeight: 500 }}>
                                            {task.title}
                                        </Typography>
                                        <Chip
                                            icon={<ScheduleIcon sx={{ fontSize: 12 }} />}
                                            label={task.task_type}
                                            size="small"
                                            sx={{
                                                fontSize: "0.6rem",
                                                height: 22,
                                                fontWeight: 600,
                                                bgcolor: isOverdue ? "error.main" : "action.hover",
                                                color: isOverdue ? "#fff" : "text.secondary",
                                                "& .MuiChip-icon": { color: isOverdue ? "#fff" : "text.secondary" },
                                            }}
                                        />
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export default UpcomingTasksTimeline;
