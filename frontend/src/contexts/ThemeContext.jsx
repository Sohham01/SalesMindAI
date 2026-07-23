import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { ThemeProvider as MuiThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { palette } from "../config/chartTheme";

const ThemeContext = createContext();

function buildTheme(mode) {
    const isDark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    return createTheme({
        palette: {
            mode: isDark ? "dark" : "light",
            primary: { main: palette.blue, light: "#42a5f5", dark: "#1565c0", contrastText: "#fff" },
            secondary: { main: palette.purple, light: "#ab47bc", dark: "#4a148c", contrastText: "#fff" },
            success: { main: palette.green, light: "#66bb6a", dark: "#1b5e20" },
            error: { main: palette.red, light: "#ef5350", dark: "#b71c1c" },
            warning: { main: palette.orange, light: "#ffa726", dark: "#e65100" },
            info: { main: palette.teal, light: "#29b6f6", dark: "#01579b" },
            ...(isDark
                ? {
                      background: { default: "#0f1117", paper: "#1a1d27" },
                      divider: "rgba(255,255,255,0.08)",
                  }
                : {
                      background: { default: "#f5f7fa", paper: "#ffffff" },
                      divider: "rgba(0,0,0,0.08)",
                  }),
        },
        typography: {
            fontFamily: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            h4: { fontWeight: 800, letterSpacing: "-0.02em" },
            h5: { fontWeight: 700, letterSpacing: "-0.01em" },
            h6: { fontWeight: 700, letterSpacing: "-0.01em" },
            subtitle1: { fontWeight: 600 },
            subtitle2: { fontWeight: 600 },
        },
        shape: { borderRadius: 12 },
        shadows: [
            "none",
            isDark ? "0 1px 3px rgba(0,0,0,0.4)" : "0 1px 3px rgba(0,0,0,0.06)",
            isDark ? "0 2px 6px rgba(0,0,0,0.4)" : "0 2px 6px rgba(0,0,0,0.08)",
            isDark ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.1)",
            isDark ? "0 6px 16px rgba(0,0,0,0.5)" : "0 6px 16px rgba(0,0,0,0.12)",
            isDark ? "0 8px 24px rgba(0,0,0,0.6)" : "0 8px 24px rgba(0,0,0,0.14)",
            ...Array(19).fill(isDark ? "0 12px 32px rgba(0,0,0,0.7)" : "0 12px 32px rgba(0,0,0,0.16)"),
        ],
        components: {
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderRadius: 16,
                        border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)",
                        backgroundImage: "none",
                        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: { backgroundImage: "none" },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: { fontWeight: 600, borderRadius: 8 },
                },
            },
            MuiToggleButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "0.75rem",
                        "&.Mui-selected": {
                            color: "#fff",
                        },
                    },
                },
            },
        },
    });
}

export function ThemeProvider({ children }) {
    const [mode, setMode] = useState(() => localStorage.getItem("theme") || "system");

    useEffect(() => {
        localStorage.setItem("theme", mode);
        const root = window.document.documentElement;
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const isDark = mode === "dark" || (mode === "system" && systemDark);
        root.setAttribute("data-theme", isDark ? "dark" : "light");
    }, [mode]);

    const theme = useMemo(() => buildTheme(mode), [mode]);

    return (
        <ThemeContext.Provider value={{ mode, setMode }}>
            <MuiThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
}

export function useThemeMode() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useThemeMode must be used within ThemeProvider");
    return context;
}
