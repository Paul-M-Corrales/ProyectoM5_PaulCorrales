import { Link } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useCatalog } from "../contexts/catalog/useCatalog";

export function HomePage() {
  const { categories } = useCategories();
  const { setFilters } = useCatalog();

  return (
    <>
      <section className="grid gap-5 py-10 md:py-20">
        <h1 className="max-w-3xl text-4xl leading-tight md:text-6xl">Armá un equipo que aguante la partida larga</h1>
        <p className="max-w-xl text-lg text-muted">Teclados, placas, monitores y sillas, con stock y especificaciones a la vista.</p>
        <div className="flex flex-wrap gap-3">
          <Link to="/catalogo" onClick={() => setFilters({ categoryId: "", search: "" })} className="btn btn-primary">Ver catálogo</Link>
          <Link to="/carrito" className="btn btn-ghost">Ir al carrito</Link>
        </div>
      </section>
      <section aria-labelledby="categorias">
        <h2 id="categorias" className="mb-4 text-2xl">Elegí por dónde empezar</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id}>
              <Link to="/catalogo" onClick={() => setFilters({ categoryId: c.id, search: "" })}
                className="card block font-display text-lg hover:bg-raised hover:text-accent">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
