import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SettingsIcon from "@mui/icons-material/Settings";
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
} from "@mui/material";

const drawerWidth = 220;

function Sidebar() {
    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                "& .MuiDrawer-paper": {
                    width: drawerWidth,
                    boxSizing: "border-box",
                },
            }}
        >
            <Toolbar>
                <Typography variant="h6" color="primary" fontWeight="bold">
                    SalesMind AI
                </Typography>
            </Toolbar>

            <List>
                <ListItem disablePadding>
                    <ListItemButton
                        component={NavLink}
                        to="/"
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? "#e3f2fd" : "transparent",
                            color: isActive ? "#1976d2" : "inherit",
                        })}
                    >
                        <ListItemIcon>
                            <DashboardIcon />
                        </ListItemIcon>
                        <ListItemText primary="Dashboard" />
                    </ListItemButton>
                </ListItem>

                <ListItem disablePadding>
                    <ListItemButton
                        component={NavLink}
                        to="/customers"
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? "#e3f2fd" : "transparent",
                            color: isActive ? "#1976d2" : "inherit",
                        })}
                    >
                        <ListItemIcon>
                            <PeopleIcon />
                        </ListItemIcon>
                        <ListItemText primary="Customers" />
                    </ListItemButton>
                </ListItem>

                <ListItem disablePadding>
                    <ListItemButton
                        component={NavLink}
                        to="/tasks"
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? "#e3f2fd" : "transparent",
                            color: isActive ? "#1976d2" : "inherit",
                        })}
                    >
                        <ListItemIcon>
                            <CalendarTodayIcon />
                        </ListItemIcon>
                        <ListItemText primary="Tasks & Calendar" />
                    </ListItemButton>
                </ListItem>

                <ListItem disablePadding>
                    <ListItemButton
                        component={NavLink}
                        to="/settings"
                        style={({ isActive }) => ({
                            backgroundColor: isActive ? "#e3f2fd" : "transparent",
                            color: isActive ? "#1976d2" : "inherit",
                        })}
                    >
                        <ListItemIcon>
                            <SettingsIcon />
                        </ListItemIcon>
                        <ListItemText primary="Settings" />
                    </ListItemButton>
                </ListItem>
            </List>
        </Drawer>
    );
}

export default Sidebar;