export function StockLabel({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-sm text-danger">Sin stock</span>;
  if (stock <= 5) return <span className="text-sm text-accent">{stock === 1 ? "Queda 1" : `Quedan ${stock}`}</span>;
  return <span className="text-sm text-ok">Disponible</span>;
}
