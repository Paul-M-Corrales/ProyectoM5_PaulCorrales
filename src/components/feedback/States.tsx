import type { ReactNode } from "react";
import { Button } from "../ui/Button";

export function LoadingState({ label = "Cargando…" }: { label?: string }) {
  return (
    <div role="status" className="grid place-items-center gap-3 py-16 text-muted">
      <span className="size-9 animate-spin rounded-full border-4 border-raised border-t-accent" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card my-8 grid justify-items-center gap-3 py-10 text-center">
      <p className="text-danger">{message}</p>
      {onRetry && <Button variant="ghost" onClick={onRetry}>Reintentar</Button>}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card my-8 grid justify-items-center gap-3 py-12 text-center">
      <h2 className="text-xl">{title}</h2>
      {children}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  return message ? <p role="alert" className="text-sm text-danger">{message}</p> : null;
}
