import { useLayoutEffect, useState } from "react";

/** Altura real (px) del primer elemento que coincide con el selector; se actualiza si cambia. */
export function useElementHeight(selector: string, fallback: number): number {
  const [height, setHeight] = useState(fallback);

  useLayoutEffect(() => {
    const element = document.querySelector(selector);
    if (!element) return;
    const measure = () => setHeight(Math.round(element.getBoundingClientRect().height));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [selector]);

  return height;
}
