import { createContext, useContext, useEffect, useState } from "react";
import { getGetMeQueryKey } from "@/lib/api";
import { setAuthTokenGetter } from "@/lib/api/custom-fetch";
import { useQueryClient } from "@tanstack/react-query";
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    const [token, setTokenState] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored) : null;
    });
    const queryClient = useQueryClient();
    useEffect(() => {
        setAuthTokenGetter(() => token);
    }, [token]);
    const setToken = (newToken, newUser = null) => {
        if (newToken) {
            localStorage.setItem("token", newToken);
            if (newUser) {
                localStorage.setItem("user", JSON.stringify(newUser));
                setUser(newUser);
            }
        }
        else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setUser(null);
        }
        setTokenState(newToken);
    };
    const logout = () => {
        setToken(null);
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
    };
    return (<AuthContext.Provider value={{ token, setToken, isAuthenticated: !!token, user, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
