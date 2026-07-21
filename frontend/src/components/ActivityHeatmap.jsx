import { useMemo } from "react";
import { Box, Stack, Typography, Skeleton, useTheme } from "@mui/material";

function ActivityHeatmap({ activities, loading }) {
    const theme = useTheme();

    const days = useMemo(() => {
        const map = new Map();
        const now = new Date();
        for (let i = 364; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const key = d.toISOString().split("T")[0];
            map.set(key, 0);
        }
        if (activities) {
            activities.forEach((activity) => {
                const key = new Date(activity.created_at).toISOString().split("T")[0];
                if (map.has(key)) map.set(key, map.get(key) + 1);
            });
        }
        return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
    }, [activities]);

    const maxCount = Math.max(...days.map((d) => d.count), 1);

    if (loading) return <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ overflowX: "auto", pb: 1 }}>
            <Box sx={{ display: "flex", gap: 0.5, minWidth: 600 }}>
                {days.map((day) => {
                    const intensity = day.count ? Math.ceil((day.count / maxCount) * 4) : 0;
                    const color = intensity === 0 ? theme.palette.action.hover : theme.palette.primary[`${Math.min(intensity + 3, 7)}00`];
                    return (
                        <Box
                            key={day.date}
                            title={`${day.date}: ${day.count} activities`}
                            sx={{
                                width: 12,
                                height: 12,
                                borderRadius: 0.5,
                                bgcolor: color,
                                flexShrink: 0,
                            }}
                        />
                    );
                })}
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
                <Typography variant="caption" color="text.secondary">Less</Typography>
                <Stack direction="row" spacing={0.5}>
                    {[0, 1, 2, 3, 4].map((level) => (
                        <Box key={level} sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: level === 0 ? theme.palette.action.hover : theme.palette.primary[`${Math.min(level + 3, 7)}00`] }} />
                    ))}
                </Stack>
                <Typography variant="caption" color="text.secondary">More</Typography>
            </Box>
        </Box>
    );
}

export default ActivityHeatmap;
