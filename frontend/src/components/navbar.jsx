import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    useTheme,
    Avatar,
    Menu,
    MenuItem,
    Divider,
    Badge,
    Tooltip,
    Stack,
    Chip,
    CircularProgress,
    Fade,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardIcon from "@mui/icons-material/Keyboard";
import SettingsIcon from "@mui/icons-material/Settings";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import { useState, useEffect } from "react";
import api from "../services/api";

const pageTitles = {
    "/": "Dashboard",
    "/customers": "Customers",
    "/tasks": "Tasks & Calendar",
    "/settings": "Settings",
};

function Navbar({ onSearchClick }) {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const theme = useTheme();
    const [profileAnchor, setProfileAnchor] = useState(null);
    const [notificationsAnchor, setNotificationsAnchor] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [loadingNotifications, setLoadingNotifications] = useState(false);

    const unreadCount = notifications.filter((n) => !n.read).length;
    const pageTitle = pageTitles[pathname] || "Dashboard";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("refresh_token");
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
                    sx={{ fontSize: { xs: "1.1rem", sm: "1.25rem" } }}
                >
                    {pageTitle}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Tooltip title="Search (Ctrl+K)" arrow>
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
                                gap: 0.75,
                                "&:hover": {
                                    borderColor: "primary.main",
                                    bgcolor: "action.hover",
                                },
                            }}
                        >
                            <SearchIcon sx={{ fontSize: 18 }} />
                            <Typography
                                variant="body2"
                                sx={{
                                    fontSize: "0.8rem",
                                    color: "text.disabled",
                                    display: { xs: "none", md: "block" },
                                }}
                            >
                                Search...
                            </Typography>
                            <Box
                                sx={{
                                    px: 0.5,
                                    py: 0.15,
                                    borderRadius: 0.5,
                                    bgcolor: "action.hover",
                                    border: `1px solid ${theme.palette.divider}`,
                                    display: { xs: "none", md: "flex" },
                                    alignItems: "center",
                                }}
                            >
                                <KeyboardIcon sx={{ fontSize: 12, color: "text.disabled" }} />
                            </Box>
                        </IconButton>
                    </Tooltip>

                    <Tooltip title={`${unreadCount} unread notifications`} arrow>
                        <IconButton
                            size="small"
                            onClick={handleNotificationsOpen}
                            sx={{
                                display: { xs: "none", sm: "flex" },
                                color: "text.secondary",
                                "&:hover": { bgcolor: "action.hover" },
                            }}
                        >
                            <Badge
                                badgeContent={unreadCount}
                                color="error"
                                sx={{ "& .MuiBadge-badge": { fontSize: "0.6rem", height: 16, minWidth: 16 } }}
                            >
                                <NotificationsIcon fontSize="small" />
                            </Badge>
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Account" arrow>
                        <IconButton
                            onClick={handleProfileOpen}
                            size="small"
                            sx={{
                                ml: 0.5,
                                p: 0.5,
                                border: `2px solid ${theme.palette.divider}`,
                                borderRadius: 2,
                                "&:hover": {
                                    borderColor: "primary.main",
                                },
                            }}
                        >
                            <Avatar
                                sx={{
                                    width: 28,
                                    height: 28,
                                    bgcolor: "primary.main",
                                    fontSize: "0.8rem",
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
                                maxWidth: 380,
                                borderRadius: 3,
                                boxShadow: theme.shadows[8],
                                overflow: "hidden",
                            },
                        }}
                    >
                        <Box sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Typography variant="subtitle2" fontWeight={700}>
                                    Notifications
                                </Typography>
                                {unreadCount > 0 && (
                                    <Chip label={`${unreadCount} new`} size="small" color="primary" sx={{ height: 22, fontSize: "0.7rem" }} />
                                )}
                            </Stack>
                        </Box>
                        <Box sx={{ maxHeight: 320, overflow: "auto" }}>
                            {loadingNotifications && (
                                <Box sx={{ py: 5, textAlign: "center" }}>
                                    <CircularProgress size={28} />
                                </Box>
                            )}
                            {!loadingNotifications && notifications.length === 0 && (
                                <Box sx={{ py: 5, textAlign: "center" }}>
                                    <NotificationsIcon sx={{ fontSize: 36, color: "text.disabled", mb: 1 }} />
                                    <Typography variant="body2" color="text.secondary">
                                        No notifications yet
                                    </Typography>
                                </Box>
                            )}
                            {notifications.map((notification) => (
                                <MenuItem
                                    key={notification.id}
                                    onClick={handleNotificationsClose}
                                    sx={{
                                        py: 1.5,
                                        px: 2.5,
                                        bgcolor: notification.read ? "transparent" : "action.hover",
                                        "&:hover": { bgcolor: "action.hover" },
                                    }}
                                >
                                    <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ width: "100%" }}>
                                        <FiberManualRecordIcon
                                            sx={{
                                                fontSize: 8,
                                                mt: 0.75,
                                                color: notification.read ? "text.disabled" : "primary.main",
                                                flexShrink: 0,
                                            }}
                                        />
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: notification.read ? 400 : 600,
                                                    color: notification.read ? "text.secondary" : "text.primary",
                                                    lineHeight: 1.4,
                                                }}
                                            >
                                                {notification.text}
                                            </Typography>
                                            {notification.created_at && (
                                                <Typography variant="caption" color="text.disabled">
                                                    {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(notification.created_at))}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Box>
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
                                minWidth: 220,
                                borderRadius: 3,
                                boxShadow: theme.shadows[8],
                                overflow: "hidden",
                            },
                        }}
                    >
                        <Box sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        bgcolor: "primary.main",
                                        fontSize: "0.9rem",
                                        fontWeight: 600,
                                    }}
                                >
                                    {username.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {username}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {localStorage.getItem("email") || "user@example.com"}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Box>
                        <Box sx={{ py: 0.75 }}>
                            <MenuItem
                                onClick={() => { navigate("/settings"); handleProfileClose(); }}
                                sx={{ py: 1, px: 2, mx: 0.75, borderRadius: 1.5 }}
                            >
                                <SettingsIcon sx={{ mr: 1.5, fontSize: 20, color: "text.secondary" }} />
                                <Typography variant="body2" fontWeight={500}>Settings</Typography>
                            </MenuItem>
                            <MenuItem
                                onClick={() => { handleLogout(); handleProfileClose(); }}
                                sx={{ py: 1, px: 2, mx: 0.75, borderRadius: 1.5, color: "error.main", "&:hover": { bgcolor: "error.lighter" } }}
                            >
                                <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} />
                                <Typography variant="body2" fontWeight={500}>Sign out</Typography>
                            </MenuItem>
                        </Box>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Navbar;
