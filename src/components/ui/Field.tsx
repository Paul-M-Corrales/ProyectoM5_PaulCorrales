import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Field({ label, ...props }: Props) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <input className="input text-base font-normal" {...props} />
    </label>
  );
}
