import { useState } from "react";
import {
    Box,
    Button,
    Paper,
    TextField,
    Typography,
    Link,
    Alert,
    InputAdornment,
    Stack,
    CircularProgress,
    Fade,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import GroupsIcon from "@mui/icons-material/Groups";
import InsightsIcon from "@mui/icons-material/Insights";
import api from "../services/api";
import { useToast } from "../contexts/ToastContext";

const features = [
    { icon: <TrendingUpIcon sx={{ fontSize: 28 }} />, title: "Smart Pipeline", desc: "AI-driven lead scoring and next-action suggestions" },
    { icon: <GroupsIcon sx={{ fontSize: 28 }} />, title: "360° Customer View", desc: "Unified profiles with notes, tasks, and activity history" },
    { icon: <InsightsIcon sx={{ fontSize: 28 }} />, title: "Real-time Analytics", desc: "Revenue trends, conversion funnels, and performance metrics" },
];

function Login() {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!username || !password || (isRegister && !email)) {
            setErrorMsg("Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            if (isRegister) {
                await api.post("/auth/register", { username, email, password });
                addToast("Registration successful! Please login.", { severity: "success" });
                setSuccessMsg("Registration successful! Please login.");
                setIsRegister(false);
                setEmail("");
                setPassword("");
            } else {
                const response = await api.post("/auth/login", { username, password });
                localStorage.setItem("token", response.data.access_token);
                localStorage.setItem("refresh_token", response.data.refresh_token);
                addToast("Logged in successfully.", { severity: "success" });
                navigate("/");
            }
        } catch (error) {
            const msg = error.response?.data?.detail || (isRegister ? "Registration failed" : "Login failed");
            setErrorMsg(msg);
            addToast(msg, { severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = () => {
        setIsRegister(!isRegister);
        setErrorMsg("");
        setSuccessMsg("");
        setUsername("");
        setEmail("");
        setPassword("");
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            <Box
                sx={{
                    flex: { xs: 0, md: 1 },
                    display: { xs: "none", md: "flex" },
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    background: (theme) =>
                        `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 40%, ${theme.palette.secondary.main} 100%)`,
                    color: "#fff",
                    p: 8,
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        top: "-20%",
                        right: "-10%",
                        width: 400,
                        height: 400,
                        borderRadius: "50%",
                        bgcolor: "rgba(255,255,255,0.05)",
                    },
                    "&::after": {
                        content: '""',
                        position: "absolute",
                        bottom: "-15%",
                        left: "-5%",
                        width: 300,
                        height: 300,
                        borderRadius: "50%",
                        bgcolor: "rgba(255,255,255,0.03)",
                    },
                }}
            >
                <Box sx={{ position: "relative", zIndex: 1, maxWidth: 420 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: 2,
                                bgcolor: "rgba(255,255,255,0.2)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backdropFilter: "blur(8px)",
                            }}
                        >
                            <AutoAwesomeIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h5" fontWeight={700}>
                            SalesMind AI
                        </Typography>
                    </Stack>
                    <Typography variant="h3" fontWeight={800} sx={{ mb: 2, lineHeight: 1.2 }}>
                        Close more deals with AI-powered CRM
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 5, opacity: 0.85, lineHeight: 1.7 }}>
                        Manage your pipeline, track customer relationships, and let AI guide your next best move.
                    </Typography>
                    <Stack spacing={3}>
                        {features.map((feature) => (
                            <Stack key={feature.title} direction="row" spacing={2} alignItems="flex-start">
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "rgba(255,255,255,0.12)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    {feature.icon}
                                </Box>
                                <Box>
                                    <Typography fontWeight={600} sx={{ mb: 0.25 }}>
                                        {feature.title}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.75 }}>
                                        {feature.desc}
                                    </Typography>
                                </Box>
                            </Stack>
                        ))}
                    </Stack>
                </Box>
            </Box>

            <Box
                sx={{
                    flex: { xs: 1, md: 0.8 },
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    bgcolor: "background.default",
                    p: 4,
                }}
            >
                <Fade in timeout={600}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 3, sm: 4.5 },
                            width: "100%",
                            maxWidth: 420,
                            borderRadius: 4,
                            border: (theme) => `1px solid ${theme.palette.divider}`,
                        }}
                    >
                        <Box sx={{ display: { xs: "block", md: "none" }, textAlign: "center", mb: 3 }}>
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 1.5,
                                        bgcolor: "primary.main",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        color: "primary.contrastText",
                                    }}
                                >
                                    <AutoAwesomeIcon sx={{ fontSize: 20 }} />
                                </Box>
                                <Typography variant="h6" fontWeight={700}>
                                    SalesMind AI
                                </Typography>
                            </Stack>
                        </Box>

                        <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                            {isRegister ? "Create your account" : "Welcome back"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            {isRegister
                                ? "Start managing your sales pipeline today"
                                : "Sign in to your dashboard"}
                        </Typography>

                        {errorMsg && (
                            <Fade in>
                                <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                                    {errorMsg}
                                </Alert>
                            </Fade>
                        )}

                        {successMsg && (
                            <Fade in>
                                <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                                    {successMsg}
                                </Alert>
                            </Fade>
                        )}

                        <form onSubmit={handleSubmit}>
                            <Stack spacing={2.25}>
                                <TextField
                                    label="Username"
                                    fullWidth
                                    size="small"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonIcon color="action" sx={{ fontSize: 20 }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                />

                                {isRegister && (
                                    <TextField
                                        label="Email Address"
                                        type="email"
                                        fullWidth
                                        size="small"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <EmailIcon color="action" sx={{ fontSize: 20 }} />
                                                </InputAdornment>
                                            ),
                                        }}
                                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                    />
                                )}

                                <TextField
                                    label="Password"
                                    type="password"
                                    fullWidth
                                    size="small"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockIcon color="action" sx={{ fontSize: 20 }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    fullWidth
                                    size="large"
                                    disabled={loading}
                                    startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                                    sx={{
                                        mt: 0.5,
                                        py: 1.4,
                                        borderRadius: 2,
                                        textTransform: "none",
                                        fontWeight: 600,
                                        fontSize: "0.95rem",
                                        boxShadow: (theme) => `0 4px 14px ${theme.palette.primary.main}40`,
                                        "&:hover": {
                                            boxShadow: (theme) => `0 6px 20px ${theme.palette.primary.main}60`,
                                        },
                                    }}
                                >
                                    {isRegister ? "Create Account" : "Sign In"}
                                </Button>
                            </Stack>
                        </form>

                        <Box sx={{ textAlign: "center", mt: 3 }}>
                            <Link
                                component="button"
                                variant="body2"
                                onClick={handleToggle}
                                sx={{
                                    fontWeight: 500,
                                    textDecoration: "none",
                                    color: "primary.main",
                                    "&:hover": { textDecoration: "underline" },
                                }}
                            >
                                {isRegister
                                    ? "Already have an account? Sign in"
                                    : "Don't have an account? Get started"}
                            </Link>
                        </Box>
                    </Paper>
                </Fade>
            </Box>
        </Box>
    );
}

export default Login;
