import { useCategories } from "../../hooks/useCategories";
import type { CatalogFilters, SortKey } from "../../types/product.types";

interface Props {
  filters: CatalogFilters;
  onChange: (filters: Partial<CatalogFilters>) => void;
}

export function CatalogFiltersBar({ filters, onChange }: Props) {
  const { categories } = useCategories();
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-6 grid gap-3 md:grid-cols-[1fr_14rem_12rem]">
      <input type="search" className="input" aria-label="Buscar por nombre o marca" placeholder="Buscar por nombre o marca"
        value={filters.search} maxLength={60} onChange={(e) => onChange({ search: e.target.value })} />
      <select className="input" aria-label="Categoría" value={filters.categoryId}
        onChange={(e) => onChange({ categoryId: e.target.value })}>
        <option value="">Todas las categorías</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select className="input" aria-label="Ordenar" value={filters.sort}
        onChange={(e) => onChange({ sort: e.target.value as SortKey })}>
        <option value="name">Nombre (A-Z)</option>
        <option value="price-asc">Menor precio</option>
        <option value="price-desc">Mayor precio</option>
      </select>
    </form>
  );
}
