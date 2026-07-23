import { Box, Typography, Skeleton, Divider, useTheme } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EditIcon from "@mui/icons-material/Edit";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import NoteIcon from "@mui/icons-material/Note";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { palette } from "../config/chartTheme";

const ACTION_ICONS = {
    created: { icon: PersonAddIcon, color: palette.green },
    updated: { icon: EditIcon, color: palette.blue },
    called: { icon: PhoneIcon, color: palette.orange },
    emailed: { icon: EmailIcon, color: palette.teal },
    completed: { icon: TaskAltIcon, color: palette.green },
    note: { icon: NoteIcon, color: palette.purple },
    default: { icon: TrendingUpIcon, color: palette.blue },
};

function getActionMeta(action) {
    if (!action) return ACTION_ICONS.default;
    const lower = action.toLowerCase();
    if (lower.includes("creat") || lower.includes("added")) return ACTION_ICONS.created;
    if (lower.includes("updat") || lower.includes("edit")) return ACTION_ICONS.updated;
    if (lower.includes("call") || lower.includes("phone")) return ACTION_ICONS.called;
    if (lower.includes("email") || lower.includes("mail")) return ACTION_ICONS.emailed;
    if (lower.includes("complet") || lower.includes("done")) return ACTION_ICONS.completed;
    if (lower.includes("note") || lower.includes("comment")) return ACTION_ICONS.note;
    return ACTION_ICONS.default;
}

function RecentActivityFeed({ sortedActivities, loading }) {
    const theme = useTheme();

    const formatTime = (value) => {
        if (!value) return "";
        const d = new Date(value);
        const now = new Date();
        const diffMs = now - d;
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin < 1) return "Just now";
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHrs = Math.floor(diffMin / 60);
        if (diffHrs < 24) return `${diffHrs}h ago`;
        const diffDays = Math.floor(diffHrs / 24);
        if (diffDays < 7) return `${diffDays}d ago`;
        return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    };

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!sortedActivities?.length)
        return (
            <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography color="text.secondary">No activity yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ maxHeight: 360, overflow: "auto" }}>
            {sortedActivities.map((activity, index) => {
                const meta = getActionMeta(activity.action);
                const Icon = meta.icon;
                return (
                    <Box key={activity.id}>
                        <Box
                            sx={{
                                display: "flex",
                                gap: 1.5,
                                py: 1.25,
                                px: 1,
                                borderRadius: 2,
                                transition: "background 0.15s",
                                "&:hover": { bgcolor: "action.hover" },
                            }}
                        >
                            <Box
                                sx={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 2,
                                    bgcolor: `${meta.color}15`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <Icon sx={{ fontSize: 18, color: meta.color }} />
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem", lineHeight: 1.3 }}>
                                    {activity.action}
                                </Typography>
                                {activity.details && (
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ display: "block", mt: 0.25, lineHeight: 1.3, fontSize: "0.75rem" }}
                                    >
                                        {activity.details}
                                    </Typography>
                                )}
                                <Typography variant="caption" color="text.disabled" sx={{ mt: 0.25, display: "block", fontSize: "0.7rem" }}>
                                    {formatTime(activity.created_at)}
                                </Typography>
                            </Box>
                        </Box>
                        {index < sortedActivities.length - 1 && <Divider variant="inset" component="li" sx={{ ml: 5.5 }} />}
                    </Box>
                );
            })}
        </Box>
    );
}

export default RecentActivityFeed;
