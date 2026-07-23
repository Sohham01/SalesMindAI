import { useMemo } from "react";
import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { stageColors, animationConfig } from "../config/chartTheme";

function SalesPipelineFunnel({ pipeline, loading, onFilter }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const max = useMemo(() => {
        if (!pipeline?.length) return 1;
        return Math.max(...pipeline.map((p) => p.customers), 1);
    }, [pipeline]);

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!pipeline?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No pipeline data yet</Typography>
            </Box>
        );

    return (
        <Box sx={{ height: 280, display: "flex", flexDirection: "column", justifyContent: "center", gap: 1, px: 1 }}>
            {pipeline.map((stage, i) => {
                const pct = Math.max((stage.customers / max) * 100, stage.customers > 0 ? 8 : 2);
                const color = stageColors[stage.stage] || theme.palette.primary.main;
                return (
                    <Box
                        key={stage.stage}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            cursor: onFilter ? "pointer" : "default",
                            "&:hover": onFilter ? { opacity: 0.8 } : {},
                        }}
                        onClick={() => onFilter && onFilter("stage", stage.stage, `Stage: ${stage.stage}`)}
                    >
                        <Typography
                            variant="caption"
                            sx={{
                                width: 80,
                                textAlign: "right",
                                fontWeight: 600,
                                color: "text.secondary",
                                fontSize: "0.7rem",
                                flexShrink: 0,
                            }}
                        >
                            {stage.stage}
                        </Typography>
                        <Box sx={{ flex: 1, position: "relative", height: 28, display: "flex", alignItems: "center" }}>
                            <Box
                                sx={{
                                    width: `${pct}%`,
                                    height: "100%",
                                    borderRadius: "4px 14px 14px 4px",
                                    background: `linear-gradient(90deg, ${color}dd, ${color}99)`,
                                    transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                                    minWidth: stage.customers > 0 ? 32 : 0,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "flex-end",
                                    pr: 1,
                                    boxShadow: stage.customers > 0 ? `0 2px 8px ${color}30` : "none",
                                }}
                            >
                                {stage.customers > 0 && (
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontWeight: 700,
                                            fontSize: "0.7rem",
                                            color: "#fff",
                                            textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                                        }}
                                    >
                                        {stage.customers}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export default SalesPipelineFunnel;
