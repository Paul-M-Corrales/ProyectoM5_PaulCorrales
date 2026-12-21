import { useState } from "react";
import { Link } from "react-router-dom";
import { ProductTable } from "../../components/admin/ProductTable";
import { ErrorState, FormError, LoadingState } from "../../components/feedback/States";
import { useAllProducts } from "../../hooks/useAllProducts";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { deleteProduct } from "../../services/productAdmin.service";
import type { Product } from "../../types/product.types";
import { normalize } from "../../utils/search";

export function ProductsAdminPage() {
  const { products, loading, error } = useAllProducts();
  const [search, setSearch] = useState("");
  const action = useAsyncAction();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message="No pudimos cargar los productos." />;
  const visible = products.filter((p) => p.nameLower.includes(normalize(search)));

  const remove = (product: Product) => {
    if (window.confirm(`¿Borrar "${product.name}"? No se puede deshacer.`)) {
      void action.run(() => deleteProduct(product.id));
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Productos ({products.length})</h1>
        <Link to="/admin/productos/nuevo" className="btn btn-primary">Nuevo producto</Link>
      </div>
      <input type="search" className="input mb-4 max-w-sm" aria-label="Filtrar productos" placeholder="Filtrar por nombre"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      <FormError message={action.error} />
      <ProductTable products={visible} onDelete={remove} />
    </>
  );
}
