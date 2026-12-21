import { Link } from "react-router-dom";
import { ProductGrid } from "../components/commerce/ProductGrid";
import { EmptyState, ErrorState, LoadingState } from "../components/feedback/States";
import { useFavorites } from "../contexts/favorites/useFavorites";
import { useProductsById } from "../hooks/useProductsById";

export function FavoritesPage() {
  const { ids, loading, error } = useFavorites();
  const byId = useProductsById(ids);
  const products = ids.flatMap((id) => byId[id] ?? []);

  if (loading || ids.some((id) => byId[id] === undefined)) return <LoadingState />;
  if (error) return <ErrorState message="No pudimos cargar tus favoritos." />;
  if (products.length === 0) {
    return <EmptyState title="Todavía no guardaste favoritos"><Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link></EmptyState>;
  }
  return (
    <>
      <h1 className="mb-5 text-3xl">Favoritos</h1>
      <ProductGrid products={products} />
    </>
  );
}
