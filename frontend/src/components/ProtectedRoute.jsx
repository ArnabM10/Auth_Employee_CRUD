import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "./Spinner.jsx";

/** Renders child routes only for logged-in users; otherwise redirects to /login. */
export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    if (loading) return <Spinner label="Checking session..." fullPage />;
    return user ? <Outlet /> : <Navigate to="/login" replace />;
}
