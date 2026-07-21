import { createContext, useContext, useState, useCallback } from "react";
import { Snackbar, Alert } from "@mui/material";

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    let toastId = 0;

    const addToast = useCallback((message, options = {}) => {
        const id = ++toastId;
        const toast = {
            id,
            message,
            severity: options.severity || "info",
            duration: options.duration || 3000,
        };
        setToasts((prev) => [...prev, toast]);
        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            {toasts.map((toast, index) => (
                <Snackbar
                    key={toast.id}
                    open={true}
                    autoHideDuration={toast.duration}
                    onClose={() => removeToast(toast.id)}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    sx={{
                        mb: index * 6 + 2,
                        mr: 2,
                    }}
                >
                    <Alert
                        onClose={() => removeToast(toast.id)}
                        severity={toast.severity}
                        variant="filled"
                        sx={{ borderRadius: 2, boxShadow: 8, minWidth: 280 }}
                    >
                        {toast.message}
                    </Alert>
                </Snackbar>
            ))}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used within ToastProvider");
    return context;
}
