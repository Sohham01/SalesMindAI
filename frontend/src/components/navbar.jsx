import {
    AppBar,
    Toolbar,
    Typography,
    Button,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const pageTitle = pathname === "/customers" ? "Customers" : pathname === "/tasks" ? "Tasks" : "Dashboard";

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <AppBar
            position="static"
            color="primary"
        >
            <Toolbar>

                <Typography variant="h6" sx={{ flexGrow: 1 }}>

                    {pageTitle}

                </Typography>

                <Button color="inherit" onClick={handleLogout} sx={{ fontWeight: "bold" }}>
                    Logout
                </Button>

            </Toolbar>
        </AppBar>
    );
}

export default Navbar;
