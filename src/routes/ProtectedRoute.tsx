import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/feedback/States";
import { useAuth } from "../contexts/auth/useAuth";

/** La seguridad real está en las reglas y en api/; esto ordena la navegación. */
export function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user, loading, error } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState label="Verificando tu sesión…" />;
  if (error) return <ErrorState message={error} />;
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location.pathname }} />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}
