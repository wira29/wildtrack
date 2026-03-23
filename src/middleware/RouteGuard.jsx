import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth/login"
        state={{ from: location }} 
        replace
      />
    );
  }

  return children;
}

export function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/admin/transactions";

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return children;
}