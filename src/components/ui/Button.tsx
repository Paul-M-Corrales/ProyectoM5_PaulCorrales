import type { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger";
}

export function Button({ variant = "primary", className = "", type = "button", ...props }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...props} />;
}
