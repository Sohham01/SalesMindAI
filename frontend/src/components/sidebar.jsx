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
                            width: 32,
                            height: 32,
                            borderRadius: 1.5,
                            bgcolor: "primary.main",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "primary.contrastText",
                            fontWeight: 700,
                            fontSize: "1rem",
                            flexShrink: 0,
                        }}
                    >
                        S
                    </Box>
                    <Collapse in={!collapsed} orientation="horizontal" timeout={300}>
                        <Typography 
                            variant="h6" 
                            fontWeight={700} 
                            color="text.primary"
                            sx={{ whiteSpace: "nowrap", ml: 1 }}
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
                            <ListItemButton
                                component={NavLink}
                                to={item.path}
                                sx={{
                                    borderRadius: 2,
                                    py: 1.25,
                                    px: 1.5,
                                    transition: "all 0.2s ease",
                                    justifyContent: collapsed ? "center" : "flex-start",
                                    "&:hover": {
                                        bgcolor: "action.hover",
                                    },
                                    "&.Mui-selected": {
                                        bgcolor: "primary.main",
                                        color: "primary.contrastText",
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
                                        minWidth: collapsed ? 40 : 40,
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
                        </ListItem>
                    ))}
                </List>
            </Box>

            <Box sx={{ p: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
                <IconButton
                    onClick={toggle}
                    sx={{
                        width: "100%",
                        justifyContent: collapsed ? "center" : "flex-start",
                        py: 1,
                        borderRadius: 2,
                        "&:hover": {
                            bgcolor: "action.hover",
                        },
                    }}
                >
                    <ChevronLeftIcon
                        sx={{
                            transition: "transform 0.3s ease",
                            transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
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
            </Box>
        </Drawer>
    );
}

export default Sidebar;
