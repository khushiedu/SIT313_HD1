import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // Keep the token after a refresh so users don't have to log in again.
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

    useEffect(() => {
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        let ignore = false;

        // The token only has the basic details, so load the latest user from the server.
        apiRequest("/me", { token }).then((result) => {
            if (ignore) return;
            if (result.ok) {
                setUser(result.data.user);
            } else if (result.status === 401) {
                logout();
            }
            setLoading(false);
        });

        return () => {
            // Don't update state if this request finishes after the token changes.
            ignore = true;
        };
    }, [token]);

    async function login(email, password) {
        const result = await apiRequest("/login", {
            method: "POST",
            body: { email, password },
        });

        if (result.ok) {
            // Save the token so the session survives a page refresh.
            localStorage.setItem("token", result.data.token);
            setToken(result.data.token);
            setUser(result.data.user);
        }

        return result;
    }

    function register(details) {
        return apiRequest("/register", { method: "POST", body: details });
    }

    function logout() {
        // Clear both copies of the session when the user logs out.
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    }

    async function refreshUser() {
        const result = await apiRequest("/me", { token });
        if (result.ok) {
            // Refresh plan details after an upgrade.
            setUser(result.data.user);
        }
    }

    const value = { user, token, loading, login, register, logout, refreshUser };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}