import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Box,
    useTheme,
    Avatar,
    Menu,
    MenuItem,
    Divider,
    Badge,
    Tooltip,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardIcon from "@mui/icons-material/Keyboard";
import { useState, useEffect } from "react";
import api from "../services/api";

function Navbar({ onSearchClick }) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const theme = useTheme();
    const [profileAnchor, setProfileAnchor] = useState(null);
    const [notificationsAnchor, setNotificationsAnchor] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [loadingNotifications, setLoadingNotifications] = useState(false);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const pageTitle = pathname === "/customers" 
        ? "Customers" 
        : pathname === "/tasks" 
            ? "Tasks & Calendar" 
            : pathname === "/settings"
                ? "Settings"
                : "Dashboard";

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const handleProfileOpen = (event) => {
        setProfileAnchor(event.currentTarget);
    };

    const handleProfileClose = () => {
        setProfileAnchor(null);
    };

    const handleNotificationsOpen = async (event) => {
        setNotificationsAnchor(event.currentTarget);
        if (notifications.length === 0 && !loadingNotifications) {
            setLoadingNotifications(true);
            try {
                const response = await api.get("/activity-logs/notifications/recent");
                setNotifications(response.data);
            } catch (err) {
                console.error("Failed to load notifications:", err);
            } finally {
                setLoadingNotifications(false);
            }
        }
    };

    const handleNotificationsClose = () => {
        setNotificationsAnchor(null);
    };

    useEffect(() => {
        const handleKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "k") {
                event.preventDefault();
                onSearchClick?.();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onSearchClick]);

    const username = localStorage.getItem("username") || "User";

    return (
        <AppBar
            position="static"
            elevation={0}
            sx={{
                borderBottom: `1px solid ${theme.palette.divider}`,
                bgcolor: "background.paper",
                color: "text.primary",
            }}
        >
            <Toolbar sx={{ justifyContent: "space-between", minHeight: 64 }}>
                <Typography 
                    variant="h6" 
                    fontWeight={700}
                    sx={{ 
                        fontSize: { xs: "1.1rem", sm: "1.25rem" }
                    }}
                >
                    {pageTitle}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Tooltip title="Search (Ctrl+K)">
                        <IconButton
                            size="small"
                            onClick={onSearchClick}
                            sx={{
                                color: "text.secondary",
                                display: { xs: "none", sm: "flex" },
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: 2,
                                px: 1.5,
                                py: 0.5,
                                mr: 1,
                            }}
                        >
                            <SearchIcon sx={{ fontSize: 18, mr: 1 }} />
                            <Typography 
                                variant="body2" 
                                sx={{ 
                                    fontSize: "0.85rem",
                                    color: "text.disabled",
                                    display: { xs: "none", md: "block" }
                                }}
                            >
                                Search...
                            </Typography>
                            <KeyboardIcon sx={{ fontSize: 14, ml: 1, color: "text.disabled" }} />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title={`${unreadCount} unread notifications`}>
                        <IconButton 
                            size="small"
                            onClick={handleNotificationsOpen}
                            sx={{ 
                                display: { xs: "none", sm: "flex" },
                                color: "text.secondary"
                            }}
                        >
                            <Badge badgeContent={unreadCount} color="error" sx={{ "& .MuiBadge-badge": { fontSize: "0.65rem", height: 16, minWidth: 16 } }}>
                                <NotificationsIcon />
                            </Badge>
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Account">
                        <IconButton
                            onClick={handleProfileOpen}
                            size="small"
                            sx={{ 
                                ml: 0.5,
                                p: 0.5,
                                border: `2px solid ${theme.palette.divider}`,
                                borderRadius: 2,
                            }}
                        >
                            <Avatar 
                                sx={{ 
                                    width: 28, 
                                    height: 28, 
                                    bgcolor: "primary.main",
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                }}
                            >
                                {username.charAt(0).toUpperCase()}
                            </Avatar>
                        </IconButton>
                    </Tooltip>

                    <Menu
                        anchorEl={notificationsAnchor}
                        open={Boolean(notificationsAnchor)}
                        onClose={handleNotificationsClose}
                        transformOrigin={{ horizontal: "right", vertical: "top" }}
                        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                        PaperProps={{
                            sx: {
                                mt: 1,
                                minWidth: 320,
                                maxWidth: 360,
                                borderRadius: 2,
                                boxShadow: theme.shadows[8],
                            },
                        }}
                    >
                        <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Notifications
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {unreadCount} unread
                            </Typography>
                        </Box>
                        {loadingNotifications && (
                            <Box sx={{ py: 4, textAlign: "center" }}>
                                <Typography variant="body2" color="text.secondary">Loading...</Typography>
                            </Box>
                        )}
                        {!loadingNotifications && notifications.length === 0 && (
                            <Box sx={{ py: 4, textAlign: "center" }}>
                                <Typography variant="body2" color="text.secondary">
                                    No notifications yet.
                                </Typography>
                            </Box>
                        )}
                        {notifications.map((notification) => (
                            <MenuItem
                                key={notification.id}
                                onClick={handleNotificationsClose}
                                sx={{
                                    py: 1.5,
                                    px: 2,
                                    bgcolor: notification.read ? "transparent" : "action.hover",
                                    borderBottom: `1px solid ${theme.palette.divider}`,
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                                    <Box
                                        sx={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: "50%",
                                            bgcolor: notification.read ? "text.disabled" : "primary.main",
                                            mt: 0.75,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <Box>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontWeight: notification.read ? 400 : 600,
                                                color: notification.read ? "text.secondary" : "text.primary",
                                            }}
                                        >
                                            {notification.text}
                                        </Typography>
                                    </Box>
                                </Box>
                            </MenuItem>
                        ))}
                    </Menu>

                    <Menu
                        anchorEl={profileAnchor}
                        open={Boolean(profileAnchor)}
                        onClose={handleProfileClose}
                        transformOrigin={{ horizontal: "right", vertical: "top" }}
                        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                        PaperProps={{
                            sx: {
                                mt: 1,
                                minWidth: 200,
                                borderRadius: 2,
                                boxShadow: theme.shadows[8],
                            },
                        }}
                    >
                        <Box sx={{ px: 2, py: 1.5 }}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                {username}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {localStorage.getItem("email") || "user@example.com"}
                            </Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <MenuItem onClick={() => { navigate("/settings"); handleProfileClose(); }}>
                            <AccountCircleIcon sx={{ mr: 1.5, fontSize: 20 }} />
                            <Typography>Profile & Settings</Typography>
                        </MenuItem>
                        <MenuItem 
                            onClick={() => { handleLogout(); handleProfileClose(); }}
                            sx={{ color: "error.main" }}
                        >
                            <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} />
                            <Typography>Logout</Typography>
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Navbar;
