import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { ToastViewport } from "../../components/feedback/ToastViewport";
import { ToastContext, type ToastApi, type ToastItem, type ToastKind } from "./ToastContext";

/** Más de tres a la vez tapan la pantalla: la más vieja cede su lugar. */
export const MAX_VISIBLE_TOASTS = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const lastId = useRef(0);

  const dismiss = useCallback((id: number) => setItems((current) => current.filter((t) => t.id !== id)), []);

  const notify = useCallback((kind: ToastKind, message: string, title?: string) => {
    const id = ++lastId.current;
    setItems((current) => {
      // El mismo aviso repetido (ej. tocar varias veces "Agregar") reinicia el existente en vez de apilarse.
      const rest = current.filter((t) => !(t.kind === kind && t.message === message && t.title === title));
      return [...rest, { id, kind, message, title }].slice(-MAX_VISIBLE_TOASTS);
    });
  }, []);

  const api = useMemo<ToastApi>(() => ({
    success: (message, title) => notify("success", message, title),
    error: (message, title) => notify("error", message, title),
    info: (message, title) => notify("info", message, title),
    dismiss,
  }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
