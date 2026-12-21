import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
      <svg viewBox="0 0 40 40" className="size-8" aria-hidden="true">
        <path fill="var(--color-accent)" d="M6 12h28c6 0 7 20 1 20-4 0-6-7-9-7H14c-3 0-5 7-9 7-6 0-5-20 1-20z" />
      </svg>
      Tercer Mando
    </Link>
  );
}
