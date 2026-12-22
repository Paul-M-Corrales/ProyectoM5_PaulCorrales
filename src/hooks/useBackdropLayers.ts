import { useEffect, useState } from "react";
import { BACKDROP_MEDIA, loadBackdropUrl } from "../config/backdrops";
import { useMediaQuery } from "./useMediaQuery";

export interface BackdropLayer { key: string; url: string }

const FADE_MS = 600;

/**
 * Mantiene la imagen vigente y, mientras dura el fundido, la anterior.
 * La nueva se descarga y decodifica antes de montarse, así no hay parpadeos.
 * Si no carga, se conserva el fondo anterior y el de respaldo (CSS) sigue visible.
 */
export function useBackdropLayers(name: string): BackdropLayer[] {
  const [layers, setLayers] = useState<BackdropLayer[]>([]);
  const enabled = useMediaQuery(BACKDROP_MEDIA);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let timer: number | undefined;
    void (async () => {
      try {
        const url = await loadBackdropUrl(name);
        const image = new Image();
        image.src = url;
        await image.decode();
        if (cancelled) return;
        setLayers((current) =>
          current[current.length - 1]?.url === url ? current : [...current.slice(-1), { key: `${name}:${url}`, url }]);
        timer = window.setTimeout(() => setLayers((current) => current.slice(-1)), FADE_MS + 100);
      } catch {
        // Queda el degradado de respaldo.
      }
    })();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [name, enabled]);

  return enabled ? layers : [];
}
