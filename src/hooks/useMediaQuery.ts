import { useSyncExternalStore } from "react";

/** true si la media query coincide. Sin matchMedia (tests, SSR) se asume que coincide. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== "function") return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => typeof window.matchMedia !== "function" || window.matchMedia(query).matches,
    () => true,
  );
}
