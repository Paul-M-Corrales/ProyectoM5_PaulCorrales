/**
 * Marcador de la grilla mientras llega el catálogo. Ocupa una altura parecida a la de la página real, así el pie de
 * página no salta de lugar cuando aparecen los productos (evita el desplazamiento de diseño).
 */
export function ProductGridSkeleton({ label = "Buscando productos…" }: { label?: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <ul aria-hidden="true" className="product-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <li key={index} className="card grid animate-pulse gap-2">
            <div className="aspect-4/3 rounded-xl bg-raised" />
            <div className="h-4 w-1/3 rounded bg-raised" />
            <div className="h-5 w-3/4 rounded bg-raised" />
            <div className="h-6 w-1/2 rounded bg-raised" />
            <div className="h-11 rounded-full bg-raised" />
          </li>
        ))}
      </ul>
    </div>
  );
}
