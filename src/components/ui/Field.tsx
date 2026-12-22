import { useId, type InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Mensaje de validación: se asocia al campo para lectores de pantalla. */
  error?: string | null;
}

export function Field({ label, error, ...props }: Props) {
  const errorId = useId();
  return (
    <div className="grid gap-1.5">
      <label className="grid gap-1.5 text-sm font-medium">
        {label}
        <input className="input text-base font-normal" aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined} {...props} />
      </label>
      {error && <p id={errorId} role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
