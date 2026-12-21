import { Link } from "react-router-dom";
import { EmptyState } from "../components/feedback/States";

export function NotFoundPage() {
  return (
    <EmptyState title="Esa página no existe">
      <Link to="/" className="btn btn-primary">Volver al inicio</Link>
    </EmptyState>
  );
}
