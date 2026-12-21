import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/auth/useAuth";
import { useCart } from "../../contexts/cart/useCart";
import { Button } from "../ui/Button";
import { Logo } from "./Logo";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-1.5 hover:text-accent ${isActive ? "text-accent" : ""}`;

export function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="z-10 border-b border-raised bg-bg/95 md:sticky md:top-0">
      <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
        <Logo />
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-1 text-sm font-medium">
          <NavLink to="/catalogo" className={linkClass}>Catálogo</NavLink>
          <NavLink to="/carrito" className={linkClass}>Carrito ({count})</NavLink>
          {user ? (
            <>
              <NavLink to="/favoritos" className={linkClass}>Favoritos</NavLink>
              <NavLink to="/ordenes" className={linkClass}>Mis compras</NavLink>
              <NavLink to="/perfil" className={linkClass}>{user.displayName}</NavLink>
              {user.role === "admin" && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
              <Button variant="ghost" className="py-1!" onClick={() => void logout()}>Salir</Button>
            </>
          ) : (
            <Link to="/ingresar" className="btn btn-primary py-1!">Ingresar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
