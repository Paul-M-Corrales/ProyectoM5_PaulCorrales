import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/auth/useAuth";
import { useFavorites } from "../../contexts/favorites/useFavorites";
import { useToast } from "../../contexts/toast/useToast";

export function FavoriteButton({ productId, name }: { productId: string; name: string }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const navigate = useNavigate();
  const busy = useRef(false);
  const active = isFavorite(productId);

  const onClick = async () => {
    if (!user) return navigate("/ingresar");
    if (busy.current) return;
    busy.current = true;
    try {
      await toggle(productId);
      // Solo se anuncia después de que Firestore aceptó el cambio.
      toast.success(active ? `${name} se quitó de favoritos.` : `${name} se agregó a favoritos.`, active ? "Quitado de favoritos" : "Favorito guardado");
    } catch {
      toast.error(`No pudimos actualizar los favoritos de ${name}. Probá de nuevo.`, "Algo salió mal");
    } finally {
      busy.current = false;
    }
  };

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Favorito: ${name}`}
      onClick={() => void onClick()}
      className={`grid size-10 cursor-pointer place-items-center rounded-full bg-bg/85 text-xl ${active ? "text-accent" : "text-ink"}`}
    >
      {active ? "♥" : "♡"}
    </button>
  );
}
