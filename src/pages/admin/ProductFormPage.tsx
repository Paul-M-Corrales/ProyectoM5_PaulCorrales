import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ProductForm } from "../../components/admin/ProductForm";
import { ErrorState, LoadingState } from "../../components/feedback/States";
import { useCategories } from "../../hooks/useCategories";
import { useSubscription, type Subscribe } from "../../hooks/useSubscription";
import { createProduct, updateProduct } from "../../services/productAdmin.service";
import { observeProduct } from "../../services/products.service";
import type { Product, ProductInput } from "../../types/product.types";
import { emptyProduct, toInput } from "../../utils/product-form";

export function ProductFormPage() {
  const { id = "nuevo" } = useParams();
  const isNew = id === "nuevo";
  const navigate = useNavigate();
  const { categories } = useCategories();
  const subscribe = useCallback<Subscribe<Product | null>>((d, e) => observeProduct(id, d, e), [id]);
  const { data: product, loading, error } = useSubscription(isNew ? null : subscribe);

  if (loading) return <LoadingState />;
  if (error || (!isNew && !product)) return <ErrorState message="No encontramos ese producto." />;

  const save = async (input: ProductInput) => {
    await (isNew ? createProduct(input) : updateProduct(id, input));
    navigate("/admin/productos");
  };

  return (
    <>
      <Link to="/admin/productos" className="text-accent underline">Volver a productos</Link>
      <h1 className="my-4 text-3xl">{isNew ? "Nuevo producto" : "Editar producto"}</h1>
      {/* key: el formulario no se pisa con cambios en vivo mientras se edita. */}
      <ProductForm key={id} initial={product ? toInput(product) : emptyProduct} categories={categories} onSave={save} />
    </>
  );
}
