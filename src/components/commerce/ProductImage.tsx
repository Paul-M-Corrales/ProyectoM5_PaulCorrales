import { useState } from "react";

export function ProductImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const broken = !src || failed === src;
  return (
    <div className={`grid aspect-4/3 place-items-center overflow-hidden rounded-xl bg-photo ${className}`}>
      {broken ? (
        <span className="text-sm text-bg">Sin imagen</span>
      ) : (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} className="size-full object-cover" />
      )}
    </div>
  );
}
