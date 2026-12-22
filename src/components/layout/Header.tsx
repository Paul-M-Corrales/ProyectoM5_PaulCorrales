import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/auth/useAuth";
import { Button } from "../ui/Button";
import { CartLink } from "./CartLink";
import { Logo } from "./Logo";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-2 py-1 text-[0.8rem] hover:text-accent sm:px-3 sm:py-1.5 sm:text-sm ${isActive ? "text-accent" : ""}`;

/**
 * Sin menú hamburguesa: todas las opciones quedan a la vista. En celular, logo y acciones van en la primera fila y
 * los enlaces se reparten en una segunda; sin sesión alcanza una sola fila.
 */
export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="z-10 border-b border-raised bg-bg/95 md:sticky md:top-0">
      <div data-guest={!user}
        className="container-page grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-0.5 py-1.5 data-[guest=true]:grid-cols-[auto_1fr_auto] md:flex md:gap-x-4 md:py-3">
        <div className="row-start-1"><Logo /></div>
        <nav aria-label="Principal"
          className="col-span-2 row-start-2 flex items-center justify-between font-medium data-[guest=true]:col-span-1 data-[guest=true]:col-start-2 data-[guest=true]:row-start-1 data-[guest=true]:justify-end md:ml-auto md:justify-end md:gap-1"
          data-guest={!user}>
          <NavLink to="/catalogo" className={linkClass}>Catálogo</NavLink>
          {user && (
            <>
              <NavLink to="/favoritos" className={linkClass}>Favoritos</NavLink>
              <NavLink to="/ordenes" className={linkClass}>Mis compras</NavLink>
              <NavLink to="/perfil" className={`${linkClass({ isActive: false })} max-w-24 truncate`}>{user.displayName}</NavLink>
              {user.role === "admin" && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            </>
          )}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center justify-end gap-1.5 data-[guest=true]:col-start-3" data-guest={!user}>
          <CartLink />
          {user
            ? <Button variant="ghost" className="px-4! py-1!" onClick={() => void logout()}>Salir</Button>
            : <Link to="/ingresar" className="btn btn-primary px-4! py-1!">Ingresar</Link>}
        </div>
      </div>
    </header>
  );
}
