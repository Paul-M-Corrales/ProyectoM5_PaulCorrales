import { NavLink, Outlet } from "react-router-dom";
import { Logo } from "./Logo";

const SECTIONS = [
  { to: "/admin", label: "Resumen" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/categorias", label: "Categorías" },
  { to: "/admin/ordenes", label: "Órdenes" },
];

export function AdminLayout() {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-b border-raised bg-surface p-4 md:border-r md:border-b-0">
        <Logo />
        <p className="mt-1 mb-4 text-sm text-accent">Panel de administración</p>
        <nav aria-label="Administración" className="flex flex-wrap gap-1 md:flex-col">
          {SECTIONS.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === "/admin"} className={({ isActive }) =>
              `rounded-xl px-3 py-2 ${isActive ? "bg-accent text-on-accent font-semibold" : "hover:bg-raised"}`}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/" className="rounded-xl px-3 py-2 text-muted hover:bg-raised">Volver a la tienda</NavLink>
        </nav>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
