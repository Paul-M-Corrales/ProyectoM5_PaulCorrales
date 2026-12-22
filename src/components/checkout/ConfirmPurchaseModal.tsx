import type { OrderItem, Shipping } from "../../types/order.types";
import { formatPrice } from "../../utils/money";
import { FormError } from "../feedback/States";
import { ProductImage } from "../commerce/ProductImage";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

interface Props {
  shipping: Shipping;
  items: OrderItem[];
  total: number;
  pending: boolean;
  error: string | null;
  /** Volver al formulario sin perder lo escrito. */
  onEdit: () => void;
  onConfirm: () => void;
}

const heading = "mb-1.5 font-display text-sm font-bold tracking-wide text-muted uppercase";

export function ConfirmPurchaseModal({ shipping, items, total, pending, error, onEdit, onConfirm }: Props) {
  const footer = (
    <>
      <Button variant="ghost" disabled={pending} onClick={onEdit}>Modificar mis datos</Button>
      <Button disabled={pending} onClick={onConfirm}>{pending ? "Confirmando…" : "Confirmar compra"}</Button>
    </>
  );

  return (
    <Modal title="Revisá tu compra" onClose={onEdit} locked={pending} footer={footer}>
      <div className="grid gap-5">
        <section>
          <h3 className={heading}>Comprador</h3>
          <p className="font-semibold">{shipping.fullName}</p>
        </section>
        <section>
          <h3 className={heading}>Datos de envío</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted">Nombre y apellido</dt><dd>{shipping.fullName}</dd>
            <dt className="text-muted">Dirección</dt><dd>{shipping.address}</dd>
            <dt className="text-muted">Ciudad</dt><dd>{shipping.city}</dd>
            <dt className="text-muted">Código postal</dt><dd>{shipping.postalCode}</dd>
          </dl>
        </section>
        <section>
          <h3 className={heading}>Productos</h3>
          <ul className="divide-y divide-raised">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 py-2">
                <ProductImage src={item.imageUrl} alt="" className="w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug">{item.name}</p>
                  <p className="text-sm text-muted">Cantidad: {item.quantity} · {formatPrice(item.price)} c/u</p>
                </div>
                <p className="font-display font-bold whitespace-nowrap">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between font-display text-xl font-bold"><span>Total</span><span>{formatPrice(total)}</span></p>
        </section>
        <p className="rounded-xl bg-raised p-3 text-sm">
          Compra de demostración: no se realiza ningún cobro ni se piden datos de tarjeta.
        </p>
        <FormError message={error} />
      </div>
    </Modal>
  );
}
