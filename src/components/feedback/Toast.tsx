import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastItem, ToastKind } from "../../contexts/toast/ToastContext";

export const TOAST_MS = 3000;
const EXIT_MS = 200;
const ICONS: Record<ToastKind, string> = { success: "✓", error: "!", info: "i" };

interface Props {
  toast: ToastItem;
  onDismiss: (id: number) => void;
}

export function Toast({ toast, onDismiss }: Props) {
  const { id, kind, title, message } = toast;
  const [closing, setClosing] = useState(false);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(TOAST_MS);
  const close = useCallback(() => setClosing(true), []);

  // Se pausa con el mouse o el foco encima (hay tiempo para leer) y retoma con lo que faltaba.
  useEffect(() => {
    if (paused || closing) return;
    const startedAt = Date.now();
    const timer = window.setTimeout(close, remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [paused, closing, close]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => onDismiss(id), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [closing, id, onDismiss]);

  return (
    <div
      role={kind === "error" ? "alert" : undefined}
      className={`toast toast-${kind}`}
      data-closing={closing || undefined}
      data-paused={paused || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span aria-hidden="true" className="toast-icon">{ICONS[kind]}</span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-display font-bold">{title}</p>}
        <p className="text-sm wrap-break-word">{message}</p>
      </div>
      <button type="button" className="toast-close" aria-label="Cerrar notificación" onClick={close}>×</button>
      <span aria-hidden="true" className="toast-bar" style={{ animationDuration: `${TOAST_MS}ms` }} />
    </div>
  );
}
