import { Link } from "react-router-dom";
import { HomeHero } from "../components/commerce/HomeHero";
import { useCategories } from "../hooks/useCategories";
import { useCatalog } from "../contexts/catalog/useCatalog";

export function HomePage() {
  const { categories } = useCategories();
  const { setFilters } = useCatalog();

  return (
    <>
      <HomeHero onBrowse={() => setFilters({ categoryId: "", search: "" })} />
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
