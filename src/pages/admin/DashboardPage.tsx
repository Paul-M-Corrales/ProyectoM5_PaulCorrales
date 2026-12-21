import { BarList } from "../../components/admin/BarList";
import { ErrorState, LoadingState } from "../../components/feedback/States";
import { useAllProducts } from "../../hooks/useAllProducts";
import { useOrders } from "../../hooks/useOrders";
import { summarize } from "../../utils/analytics";
import { formatPrice } from "../../utils/money";
import { ORDER_STATUSES, STATUS_LABELS } from "../../utils/order-status";

export function DashboardPage() {
  const { orders, loading, error } = useOrders({ max: 500 });
  const catalog = useAllProducts();

  if (loading || catalog.loading) return <LoadingState />;
  if (error || catalog.error) return <ErrorState message="No pudimos calcular el resumen." />;
  const data = summarize(orders, catalog.products);
  const tiles = [
    { label: "Ventas", value: formatPrice(data.revenue) },
    { label: "Órdenes", value: data.orderCount },
    { label: "Ticket promedio", value: formatPrice(data.averageTicket) },
  ];

  return (
    <>
      <h1 className="text-3xl">Resumen</h1>
      <p className="mb-5 text-sm text-muted">Sobre las últimas 500 órdenes. Las canceladas no suman ventas.</p>
      <dl className="grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="card">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className="font-display text-3xl font-bold">{t.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <BarList title="Órdenes por estado" rows={ORDER_STATUSES.map((s) => ({ label: STATUS_LABELS[s], value: data.byStatus[s] }))} />
        <BarList title="Más vendidos (unidades)" rows={data.topProducts.map((p) => ({ label: p.name, value: p.units }))} />
        <BarList title="Stock bajo (unidades)" rows={data.lowStock.map((p) => ({ label: p.name, value: p.stock }))} />
      </div>
    </>
  );
}
