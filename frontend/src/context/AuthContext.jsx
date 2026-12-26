import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";
import { authApi, setUnauthorizedHandler } from "../services/api.js";

const AuthContext = createContext(null);

/** Holds the current user for the whole app. `loading` is true while we check the cookie on page load. */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On first load, ask the server "who am I?" (the cookie is sent automatically)
    useEffect(() => {
        authApi
            .me()
            .then((data) => setUser(data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    // If any protected API call returns 401, clear the user so the router redirects to /login
    useEffect(() => {
        setUnauthorizedHandler(() => setUser(null));
    }, []);

    const login = useCallback(async (credentials) => {
        const data = await authApi.login(credentials);
        setUser(data.user);
    }, []);

    const register = useCallback(async (details) => {
        const data = await authApi.register(details);
        setUser(data.user);
    }, []);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } finally {
            setUser(null); // even if the request fails, drop local state
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
