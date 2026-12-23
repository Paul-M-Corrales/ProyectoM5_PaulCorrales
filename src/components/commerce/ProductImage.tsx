import { useState } from "react";

/** `priority`: imagen visible al cargar la página; se pide enseguida en vez de diferirla (mejora el LCP). */
export function ProductImage({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  const broken = !src || failed === src;
  return (
    <div className={`grid aspect-4/3 place-items-center overflow-hidden rounded-xl bg-photo ${className}`}>
      {broken ? (
        <span className="text-sm text-bg">Sin imagen</span>
      ) : (
        <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} onError={() => setFailed(src)} className="size-full object-cover" />
      )}
    </div>
  );
}
