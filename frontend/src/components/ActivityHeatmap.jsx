import { useMemo } from "react";
import { Box, Stack, Typography, Skeleton, Tooltip as MuiTooltip, useTheme } from "@mui/material";
import { palette } from "../config/chartTheme";

const LEVELS = [0, 1, 2, 3, 4, 5];
const LEVEL_COLORS = [
    "action.hover",
    "#c8e6c9",
    "#66bb6a",
    "#2e7d32",
    "#1b5e20",
    "#0d3311",
];

function ActivityHeatmap({ activities, loading }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const darkLevelColors = [
        "rgba(255,255,255,0.06)",
        "#1b5e20",
        "#2e7d32",
        "#43a047",
        "#66bb6a",
        "#a5d6a7",
    ];

    const colors = isDark ? darkLevelColors : LEVEL_COLORS;

    const { weeks, months } = useMemo(() => {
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

        const entries = Array.from(map.entries()).map(([date, count]) => ({ date, count }));
        const maxCount = Math.max(...entries.map((e) => e.count), 1);

        const wks = [];
        for (let i = 0; i < entries.length; i += 7) {
            wks.push(entries.slice(i, i + 7));
        }

        const monthLabels = [];
        let lastMonth = -1;
        wks.forEach((week, wi) => {
            const firstDate = new Date(week[0].date);
            const m = firstDate.getMonth();
            if (m !== lastMonth) {
                monthLabels.push({ index: wi, label: firstDate.toLocaleString("default", { month: "short" }) });
                lastMonth = m;
            }
        });

        return {
            weeks: wks.map((w) => w.map((d) => ({ ...d, intensity: d.count ? Math.min(Math.ceil((d.count / maxCount) * 5), 5) : 0 }))),
            months: monthLabels,
        };
    }, [activities]);

    if (loading) return <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />;

    return (
        <Box sx={{ overflowX: "auto", pb: 1 }}>
            <Box sx={{ width: "100%", minWidth: 0 }}>
                <Stack direction="row" spacing={0.5} alignItems="flex-start">
                    <Box sx={{ width: 32, flexShrink: 0 }} />
                    <Box sx={{ display: "flex", gap: 0.5, flex: 1, minWidth: 0, mb: 0.5, position: "relative", height: 16 }}>
                        {months.map((m, i) => {
                            const nextIndex = i < months.length - 1 ? months[i + 1].index : weeks.length;
                            const span = nextIndex - m.index;
                            return (
                                <Typography
                                    key={m.index}
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        flex: span,
                                        fontSize: "0.65rem",
                                        fontWeight: 600,
                                        lineHeight: "16px",
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                    }}
                                >
                                    {m.label}
                                </Typography>
                            );
                        })}
                    </Box>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="flex-start">
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, width: 32, flexShrink: 0 }}>
                        {["", "Mon", "", "Wed", "", "Fri", ""].map((day, i) => (
                            <Typography key={i} variant="caption" color="text.secondary" sx={{ fontSize: "0.6rem", height: 14, lineHeight: "14px" }}>
                                {day}
                            </Typography>
                        ))}
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.5, flex: 1, minWidth: 0 }}>
                        {weeks.map((week, wi) => (
                            <Box key={wi} sx={{ display: "flex", flexDirection: "column", gap: 0.5, flex: 1, minWidth: 0 }}>
                                {week.map((day) => (
                                    <MuiTooltip
                                        key={day.date}
                                        title={`${day.date}: ${day.count} activit${day.count === 1 ? "y" : "ies"}`}
                                        arrow
                                        placement="top"
                                    >
                                        <Box
                                            sx={{
                                                width: "100%",
                                                aspectRatio: "1",
                                                borderRadius: 1,
                                                bgcolor: colors[day.intensity],
                                                cursor: "pointer",
                                                transition: "transform 0.15s",
                                                "&:hover": { transform: "scale(1.3)", zIndex: 1 },
                                            }}
                                        />
                                    </MuiTooltip>
                                ))}
                            </Box>
                        ))}
                    </Box>
                </Stack>
                <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", mt: 1, gap: 0.5 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>Less</Typography>
                    {LEVELS.map((level) => (
                        <Box
                            key={level}
                            sx={{
                                width: 13,
                                height: 13,
                                borderRadius: 2,
                                bgcolor: colors[level],
                            }}
                        />
                    ))}
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>More</Typography>
                </Box>
            </Box>
        </Box>
    );
}

export default ActivityHeatmap;
