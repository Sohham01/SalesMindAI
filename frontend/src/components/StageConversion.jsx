import { Box, Skeleton, Stack, Typography, useTheme } from "@mui/material";
import { palette, stageColors, animationConfig } from "../config/chartTheme";

function StageConversion({ stageConversion, loading, onFilter }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;

    const data = stageConversion || [];
    if (!data.length)
        return (
            <Box sx={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No conversion data yet</Typography>
            </Box>
        );
    const maxCount = Math.max(...data.map((d) => d.count), 1);

    return (
        <Box sx={{ height: 300, display: "flex", flexDirection: "column", gap: 1.5, py: 1 }}>
            {data.map((step, i) => {
                const widthPct = Math.max((step.count / maxCount) * 100, 8);
                const stageColor = stageColors[step.from] || palette.blue;
                return (
                    <Box
                        key={i}
                        sx={{
                            cursor: onFilter ? "pointer" : "default",
                            "&:hover": onFilter ? { opacity: 0.8 } : {},
                        }}
                        onClick={() => onFilter && onFilter("stage", step.from, `Stage: ${step.from}`)}
                    >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: stageColor, flexShrink: 0 }} />
                                <Typography variant="body2" fontWeight={600} fontSize="0.8rem">
                                    {step.from}
                                </Typography>
                                <Typography variant="caption" color="text.disabled">→</Typography>
                                <Typography variant="body2" fontWeight={600} fontSize="0.8rem" color="text.secondary">
                                    {step.to}
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Typography variant="caption" color="text.secondary">{step.count} customers</Typography>
                                <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    sx={{
                                        color: step.rate >= 50 ? "success.main" : step.rate >= 25 ? "warning.main" : "error.main",
                                        bgcolor: step.rate >= 50 ? "success.lighter" : step.rate >= 25 ? "warning.lighter" : "error.lighter",
                                        px: 1,
                                        py: 0.25,
                                        borderRadius: 1,
                                    }}
                                >
                                    {step.rate}%
                                </Typography>
                            </Stack>
                        </Stack>
                        <Box
                            sx={{
                                height: 28,
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                overflow: "hidden",
                                position: "relative",
                            }}
                        >
                            <Box
                                sx={{
                                    height: "100%",
                                    width: `${widthPct}%`,
                                    borderRadius: 2,
                                    background: `linear-gradient(90deg, ${stageColor}, ${stageColor}90)`,
                                    transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                                    position: "relative",
                                }}
                            />
                            <Typography
                                variant="caption"
                                sx={{
                                    position: "absolute",
                                    right: 8,
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    fontWeight: 600,
                                    color: widthPct > 30 ? "#fff" : "text.secondary",
                                    fontSize: "0.7rem",
                                }}
                            >
                                {step.count}
                            </Typography>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export default StageConversion;
