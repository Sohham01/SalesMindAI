import { useState } from "react";
import {
    Box,
    Button,
    Paper,
    TextField,
    Typography,
    Link,
    Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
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
                height: "100vh",
                backgroundColor: "#f5f7fb",
            }}
        >
            <Paper
                elevation={6}
                sx={{
                    p: 4,
                    width: 400,
                    borderRadius: 2,
                }}
            >
                <Typography
                    variant="h4"
                    align="center"
                    color="primary"
                    fontWeight="bold"
                    gutterBottom
                >
                    SalesMind AI
                </Typography>

                <Typography
                    variant="body2"
                    align="center"
                    color="textSecondary"
                    sx={{ mb: 3 }}
                >
                    {isRegister
                        ? "Create a new account to get started"
                        : "Sign in to access your CRM dashboard"}
                </Typography>

                {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {errorMsg}
                    </Alert>
                )}

                {successMsg && (
                    <Alert severity="success" sx={{ mb: 2 }}>
                        {successMsg}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        label="Username"
                        fullWidth
                        margin="normal"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    {isRegister && (
                        <TextField
                            label="Email Address"
                            type="email"
                            fullWidth
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    )}

                    <TextField
                        label="Password"
                        type="password"
                        fullWidth
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        size="large"
                        sx={{ mt: 3, mb: 2, textTransform: "none", fontWeight: "bold" }}
                    >
                        {isRegister ? "Register" : "Sign In"}
                    </Button>
                </form>

                <Box sx={{ textAlign: "center", mt: 1 }}>
                    <Link
                        component="button"
                        variant="body2"
                        onClick={handleToggle}
                        underline="hover"
                        sx={{ fontWeight: 500 }}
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