import type { CSSProperties } from "react";
import { useBackdropLayers } from "../../hooks/useBackdropLayers";
import { useElementHeight } from "../../hooks/useElementHeight";
import "../../styles/backdrop.css";

const HEADER_FALLBACK_PX = 57;

/** Fondo fijo de una pantalla (catálogo, carrito, perfil…): empieza bajo el header (altura real) y deja los márgenes para el arte. */
export function PageBackdrop({ name }: { name: string }) {
  const layers = useBackdropLayers(name);
  const headerHeight = useElementHeight("header", HEADER_FALLBACK_PX);
  return (
    <div className="backdrop" aria-hidden="true" data-testid="category-backdrop"
      style={{ "--backdrop-top": `${headerHeight}px` } as CSSProperties}>
      {layers.map((layer) => (
        <img key={layer.key} className="backdrop-layer" src={layer.url} width={1774} height={887} alt="" decoding="async" draggable={false} />
      ))}
    </div>
  );
}
