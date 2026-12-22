import { Link, Outlet } from "react-router-dom";
import { Header } from "./Header";
import { RouteBackdrop } from "./RouteBackdrop";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:p-3">Saltar al contenido</a>
      <Header />
      <RouteBackdrop />
      <main id="contenido" className="container-page flex-1 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-raised py-6 text-center text-sm text-muted">
        Tercer Mando es un proyecto académico. Productos, precios y pagos son de demostración.{" "}
        <Link to="/creditos" className="underline">Créditos de fotos</Link>
      </footer>
    </div>
  );
}
