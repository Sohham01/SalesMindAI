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
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!username || !password || (isRegister && !email)) {
            setErrorMsg("Please fill in all fields");
            return;
        }

        try {
            if (isRegister) {
                await api.post("/auth/register", {
                    username,
                    email,
                    password,
                });
                setSuccessMsg("Registration successful! Please login.");
                setIsRegister(false);
                setEmail("");
                setPassword("");
            } else {
                const response = await api.post("/auth/login", {
                    username,
                    password,
                });
                localStorage.setItem("token", response.data.access_token);
                navigate("/");
            }
        } catch (error) {
            setErrorMsg(
                error.response?.data?.detail || 
                (isRegister ? "Registration failed" : "Login failed")
            );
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
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "100vh",
                bgcolor: "background.default",
                p: 2,
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    p: { xs: 3, sm: 4 },
                    width: "100%",
                    maxWidth: 420,
                    borderRadius: 3,
                }}
            >
                <Box sx={{ textAlign: "center", mb: 3 }}>
                    <Typography
                        variant="h4"
                        color="primary"
                        fontWeight={800}
                        sx={{ mb: 0.5 }}
                    >
                        SalesMind AI
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        {isRegister
                            ? "Create a new account to get started"
                            : "Sign in to access your CRM dashboard"}
                    </Typography>
                </Box>

                {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                        {errorMsg}
                    </Alert>
                )}

                {successMsg && (
                    <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                        {successMsg}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <Stack spacing={2.5}>
                        <TextField
                            label="Username"
                            fullWidth
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PersonIcon color="action" />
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
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <EmailIcon color="action" />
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
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" />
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
                            sx={{ 
                                mt: 1, 
                                py: 1.5, 
                                borderRadius: 2,
                                textTransform: "none", 
                                fontWeight: 600,
                                fontSize: "1rem"
                            }}
                        >
                            {isRegister ? "Register" : "Sign In"}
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
                            "&:hover": { textDecoration: "underline" }
                        }}
                    >
                        {isRegister
                            ? "Already have an account? Sign In"
                            : "Don't have an account? Register"}
                    </Link>
                </Box>
            </Paper>
        </Box>
    );
}

export default Login;
