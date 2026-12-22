import type { FormEvent } from "react";
import type { Shipping } from "../../types/order.types";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";

export const SHIPPING_FIELDS: { key: keyof Shipping; label: string; autoComplete: string; max: number }[] = [
  { key: "fullName", label: "Nombre y apellido", autoComplete: "name", max: 80 },
  { key: "address", label: "Dirección", autoComplete: "street-address", max: 120 },
  { key: "city", label: "Ciudad", autoComplete: "address-level2", max: 60 },
  { key: "postalCode", label: "Código postal", autoComplete: "postal-code", max: 10 },
];

interface Props {
  shipping: Shipping;
  onChange: (shipping: Shipping) => void;
  /** Datos válidos: se pasa a revisar la compra (todavía no se crea la orden). */
  onReview: () => void;
}

export function ShippingForm({ shipping, onChange, onReview }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onReview();
  };

  return (
    <form onSubmit={submit} className="card grid content-start gap-4">
      <h1 className="text-2xl">Finalizar compra</h1>
      {SHIPPING_FIELDS.map(({ key, label, autoComplete, max }) => (
        <Field key={key} label={label} autoComplete={autoComplete} required minLength={2} maxLength={max}
          value={shipping[key]} onChange={(e) => onChange({ ...shipping, [key]: e.target.value })} />
      ))}
      <p className="rounded-xl bg-raised p-3 text-sm">Pago simulado: no se piden datos de tarjeta ni se cobra dinero.</p>
      <Button type="submit">Revisar compra</Button>
    </form>
  );
}
