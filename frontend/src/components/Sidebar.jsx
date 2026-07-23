import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SettingsIcon from "@mui/icons-material/Settings";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import { NavLink } from "react-router-dom";

import {
    Drawer,
    Toolbar,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Box,
    IconButton,
    useTheme,
    Collapse,
    Tooltip,
} from "@mui/material";
import { useSidebar } from "../contexts/SidebarContext";

const drawerWidth = 240;
const collapsedWidth = 72;

function Sidebar() {
    const theme = useTheme();
    const { collapsed, toggle } = useSidebar();

    const navItems = [
        { path: "/", label: "Dashboard", icon: <DashboardIcon /> },
        { path: "/customers", label: "Customers", icon: <PeopleIcon /> },
        { path: "/tasks", label: "Tasks & Calendar", icon: <CalendarTodayIcon /> },
        { path: "/settings", label: "Settings", icon: <SettingsIcon /> },
    ];

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: collapsed ? collapsedWidth : drawerWidth,
                transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                "& .MuiDrawer-paper": {
                    width: collapsed ? collapsedWidth : drawerWidth,
                    boxSizing: "border-box",
                    borderRight: `1px solid ${theme.palette.divider}`,
                    bgcolor: "background.paper",
                    transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    overflowX: "hidden",
                },
            }}
        >
            <Toolbar sx={{ px: 2, minHeight: 64 }}>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        py: 1,
                        width: "100%",
                        justifyContent: collapsed ? "center" : "flex-start",
                    }}
                >
                    <Box
                        sx={{
                            width: 34,
                            height: 34,
                            borderRadius: 2,
                            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: "0.95rem",
                            flexShrink: 0,
                            boxShadow: `0 2px 8px ${theme.palette.primary.main}40`,
                        }}
                    >
                        S
                    </Box>
                    <Collapse in={!collapsed} orientation="horizontal" timeout={300}>
                        <Typography
                            variant="h6"
                            fontWeight={700}
                            color="text.primary"
                            sx={{ whiteSpace: "nowrap", ml: 0.5 }}
                        >
                            SalesMind AI
                        </Typography>
                    </Collapse>
                </Box>
            </Toolbar>

            <Box sx={{ px: 1.5, pb: 2, flex: 1, display: "flex", flexDirection: "column" }}>
                <List dense sx={{ flex: 1 }}>
                    {navItems.map((item) => (
                        <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                            {collapsed ? (
                                <Tooltip title={item.label} placement="right" arrow>
                                    <ListItemButton
                                        component={NavLink}
                                        to={item.path}
                                        sx={{
                                            borderRadius: 2,
                                            py: 1.25,
                                            justifyContent: "center",
                                            transition: "all 0.2s ease",
                                            "&:hover": {
                                                bgcolor: "action.hover",
                                            },
                                            "&.Mui-selected": {
                                                bgcolor: "primary.main",
                                                color: "primary.contrastText",
                                                boxShadow: `0 2px 8px ${theme.palette.primary.main}40`,
                                                "&:hover": {
                                                    bgcolor: "primary.dark",
                                                },
                                                "& .MuiListItemIcon-root": {
                                                    color: "primary.contrastText",
                                                },
                                            },
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 0,
                                                color: "inherit",
                                                justifyContent: "center",
                                            }}
                                        >
                                            {item.icon}
                                        </ListItemIcon>
                                    </ListItemButton>
                                </Tooltip>
                            ) : (
                                <ListItemButton
                                    component={NavLink}
                                    to={item.path}
                                    sx={{
                                        borderRadius: 2,
                                        py: 1.25,
                                        px: 1.5,
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            bgcolor: "action.hover",
                                        },
                                        "&.Mui-selected": {
                                            bgcolor: "primary.main",
                                            color: "primary.contrastText",
                                            boxShadow: `0 2px 8px ${theme.palette.primary.main}40`,
                                            "&:hover": {
                                                bgcolor: "primary.dark",
                                            },
                                            "& .MuiListItemIcon-root": {
                                                color: "primary.contrastText",
                                            },
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 40,
                                            color: "inherit",
                                            justifyContent: "center",
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>
                                    <Collapse in={!collapsed} orientation="horizontal" timeout={200}>
                                        <ListItemText
                                            primary={item.label}
                                            slotProps={{
                                                primary: {
                                                    sx: {
                                                        fontSize: "0.875rem",
                                                        fontWeight: 500,
                                                        whiteSpace: "nowrap",
                                                    },
                                                },
                                            }}
                                        />
                                    </Collapse>
                                </ListItemButton>
                            )}
                        </ListItem>
                    ))}
                </List>
            </Box>

            <Box sx={{ p: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
                <Tooltip title={collapsed ? "Expand" : ""} placement="right" arrow>
                    <IconButton
                        onClick={toggle}
                        sx={{
                            width: "100%",
                            justifyContent: collapsed ? "center" : "flex-start",
                            py: 1,
                            borderRadius: 2,
                            color: "text.secondary",
                            "&:hover": {
                                bgcolor: "action.hover",
                                color: "text.primary",
                            },
                        }}
                    >
                        <ChevronLeftIcon
                            sx={{
                                transition: "transform 0.3s ease",
                                transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
                                fontSize: 20,
                            }}
                        />
                        {!collapsed && (
                            <Collapse in={!collapsed} orientation="horizontal" timeout={200}>
                                <Typography variant="body2" sx={{ ml: 1, fontWeight: 500 }}>
                                    Collapse
                                </Typography>
                            </Collapse>
                        )}
                    </IconButton>
                </Tooltip>
            </Box>
        </Drawer>
    );
}

export default Sidebar;
