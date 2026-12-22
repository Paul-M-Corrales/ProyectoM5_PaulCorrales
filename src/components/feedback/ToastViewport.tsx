import type { ToastItem } from "../../contexts/toast/ToastContext";
import { Toast } from "./Toast";
import "../../styles/toast.css";

interface Props {
  items: ToastItem[];
  onDismiss: (id: number) => void;
}

/** La región existe siempre (vacía) para que los lectores de pantalla anuncien cada aviso que se agrega. */
export function ToastViewport({ items, onDismiss }: Props) {
  return (
    <section aria-label="Notificaciones" aria-live="polite" aria-relevant="additions" className="toast-viewport">
      {items.map((item) => <Toast key={item.id} toast={item} onDismiss={onDismiss} />)}
    </section>
  );
}
