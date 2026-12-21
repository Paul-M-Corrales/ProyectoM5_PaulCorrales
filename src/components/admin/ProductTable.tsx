import { Link } from "react-router-dom";
import type { Product } from "../../types/product.types";
import { formatPrice } from "../../utils/money";
import { Button } from "../ui/Button";

export function ProductTable({ products, onDelete }: { products: Product[]; onDelete: (p: Product) => void }) {
  if (products.length === 0) return <p className="card text-muted">No hay productos para mostrar.</p>;
  return (
    <div className="card relative overflow-x-auto">
      <table className="w-full min-w-xl text-left text-sm">
        <thead className="text-muted">
          <tr><th className="p-2">Nombre</th><th>Precio</th><th>Stock</th><th>Visible</th><th><span className="sr-only">Acciones</span></th></tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-t border-raised">
              <td className="p-2">{product.name}</td>
              <td>{formatPrice(product.price)}</td>
              <td className={product.stock <= 5 ? "text-accent" : ""}>{product.stock}</td>
              <td>{product.active ? "Sí" : "No"}</td>
              <td className="py-1 text-right whitespace-nowrap">
                <Link to={`/admin/productos/${product.id}`} className="mr-2 text-accent underline">Editar</Link>
                <Button variant="danger" className="py-1!" onClick={() => onDelete(product)} aria-label={`Borrar ${product.name}`}>Borrar</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
