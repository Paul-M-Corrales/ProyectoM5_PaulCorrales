import { useEffect } from "react";
import { PageBackdrop } from "../components/commerce/PageBackdrop";
import { CatalogFiltersBar } from "../components/commerce/CatalogFiltersBar";
import { ProductGrid } from "../components/commerce/ProductGrid";
import { ProductGridSkeleton } from "../components/commerce/ProductGridSkeleton";
import { EmptyState, ErrorState } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { backdropForCategory } from "../config/backdrops";
import { useCatalog } from "../contexts/catalog/useCatalog";

export function CatalogPage() {
  const { items, filters, status, hasMore, setFilters, loadMore, reload, revalidate } = useCatalog();
  // Al mostrar el catálogo (o si el servidor cambió mientras estaba abierto) se vuelve a leer lo que haya cambiado.
  useEffect(() => revalidate(), [revalidate]);

  return (
    <>
      <PageBackdrop name={backdropForCategory(filters.categoryId)} />
      <h1 className="mb-5 text-3xl">Catálogo</h1>
      <CatalogFiltersBar filters={filters} onChange={setFilters} />
      {status === "loading" && <ProductGridSkeleton />}
      {status === "error" && <ErrorState message="No pudimos cargar el catálogo." onRetry={reload} />}
      {status === "ready" && items.length === 0 && !hasMore && (
        <EmptyState title="No encontramos productos con esos filtros">
          <Button variant="ghost" onClick={() => setFilters({ search: "", categoryId: "" })}>Limpiar filtros</Button>
        </EmptyState>
      )}
      <ProductGrid products={items} />
      {hasMore && status !== "loading" && (
        <div className="mt-8 text-center">
          <Button variant="ghost" onClick={loadMore} disabled={status === "loadingMore"}>
            {status === "loadingMore" ? "Cargando…" : "Ver más productos"}
          </Button>
        </div>
      )}
    </>
  );
}
