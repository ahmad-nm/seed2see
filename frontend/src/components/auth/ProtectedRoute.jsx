import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "../../styles/components/auth/protectedRoute.module.css";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className={styles.loading}>Loading...</div>;
    }

    // Remember where the visitor was going so login can send them back there
    return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}