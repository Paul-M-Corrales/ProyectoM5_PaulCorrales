import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/auth/useAuth";
import { useFavorites } from "../../contexts/favorites/useFavorites";

export function FavoriteButton({ productId, name }: { productId: string; name: string }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const navigate = useNavigate();
  const active = isFavorite(productId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Favorito: ${name}`}
      onClick={() => (user ? void toggle(productId) : navigate("/ingresar"))}
      className={`grid size-10 cursor-pointer place-items-center rounded-full bg-bg/85 text-xl ${active ? "text-accent" : "text-ink"}`}
    >
      {active ? "♥" : "♡"}
    </button>
  );
}
