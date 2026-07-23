import { useMemo } from "react";
import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { funnelColors, animationConfig } from "../config/chartTheme";

function ConversionFunnel({ pipeline, loading }) {
    const theme = useTheme();

    if (loading) return <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />;
    if (!pipeline?.length)
        return (
            <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">No data yet</Typography>
            </Box>
        );

    const max = Math.max(...pipeline.map((p) => p.customers), 1);

    return (
        <Box sx={{ height: 280, display: "flex", flexDirection: "column", justifyContent: "center", gap: 0.75, px: 2 }}>
            {pipeline.map((stage, i) => {
                const pct = Math.max((stage.customers / max) * 100, stage.customers > 0 ? 12 : 3);
                const color = funnelColors[i % funnelColors.length];
                return (
                    <Box key={stage.stage} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                width: 72,
                                textAlign: "right",
                                fontWeight: 600,
                                color: "text.secondary",
                                fontSize: "0.7rem",
                                flexShrink: 0,
                            }}
                        >
                            {stage.stage}
                        </Typography>
                        <Box sx={{ flex: 1, position: "relative", height: 26, display: "flex", alignItems: "center" }}>
                            <Box
                                sx={{
                                    width: `${pct}%`,
                                    height: "100%",
                                    borderRadius: "4px 12px 12px 4px",
                                    background: `linear-gradient(90deg, ${color}ee, ${color}aa)`,
                                    transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                                    minWidth: stage.customers > 0 ? 40 : 0,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    px: 1,
                                    boxShadow: stage.customers > 0 ? `0 2px 8px ${color}25` : "none",
                                }}
                            >
                                {stage.customers > 0 && (
                                    <>
                                        <Typography
                                            variant="caption"
                                            sx={{ fontWeight: 700, fontSize: "0.7rem", color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                                        >
                                            {stage.customers}
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            sx={{ fontWeight: 600, fontSize: "0.65rem", color: "rgba(255,255,255,0.85)" }}
                                        >
                                            {Math.round((stage.customers / max) * 100)}%
                                        </Typography>
                                    </>
                                )}
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export default ConversionFunnel;
