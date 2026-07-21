import { useMemo } from "react";
import { Box, Typography, Skeleton, Divider, useTheme } from "@mui/material";

function RecentActivityFeed({ sortedActivities, loading }) {
    const theme = useTheme();

    const formatTime = (value) => {
        if (!value) return "";
        const d = new Date(value);
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    if (loading) return <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 2 }} />;
    if (!sortedActivities?.length) return <Box sx={{ py: 6, textAlign: "center" }}><Typography color="text.secondary">No activity yet</Typography></Box>;

    return (
        <Box sx={{ maxHeight: 340, overflow: "auto" }}>
            {sortedActivities.map((activity, index) => (
                <Box key={activity.id}>
                    <Box sx={{ display: "flex", gap: 1.5, py: 1.5, px: 1, borderRadius: 1, "&:hover": { bgcolor: "action.hover" } }}>
                        <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: "action.hover", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "primary.main" }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem" }}>{activity.action}</Typography>
                            {activity.details && <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>{activity.details}</Typography>}
                            <Typography variant="caption" color="text.disabled" sx={{ mt: 0.25, display: "block" }}>{formatTime(activity.created_at)}</Typography>
                        </Box>
                    </Box>
                    {index < sortedActivities.length - 1 && <Divider variant="inset" component="li" sx={{ ml: 4 }} />}
                </Box>
            ))}
        </Box>
    );
}

export default RecentActivityFeed;
