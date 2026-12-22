import { NavLink } from "react-router-dom";
import { useCart } from "../../contexts/cart/useCart";

/** Ícono de carrito con la cantidad de productos; el contador se actualiza solo con el carrito. */
export function CartLink() {
  const { count } = useCart();
  return (
    <NavLink to="/carrito" aria-label={`Carrito (${count})`}
      className={({ isActive }) => `relative grid size-10 place-items-center rounded-full hover:text-accent ${isActive ? "text-accent" : ""}`}>
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" />
        <path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
      </svg>
      {count > 0 && (
        <span key={count} aria-hidden="true" className="cart-badge">{count > 99 ? "99+" : count}</span>
      )}
    </NavLink>
  );
}
