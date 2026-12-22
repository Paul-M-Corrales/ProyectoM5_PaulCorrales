import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useElementHeight } from "./useElementHeight";

describe("useElementHeight", () => {
  afterEach(() => { document.body.innerHTML = ""; vi.unstubAllGlobals(); });

  it("devuelve la altura real del elemento y observa sus cambios", () => {
    document.body.innerHTML = "<header></header>";
    const header = document.querySelector("header") as HTMLElement;
    header.getBoundingClientRect = () => ({ height: 73.4 }) as DOMRect;
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class { observe = observe; disconnect = disconnect; });
    const { result, unmount } = renderHook(() => useElementHeight("header", 57));
    expect(result.current).toBe(73);
    expect(observe).toHaveBeenCalledWith(header);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("usa el valor de respaldo si el elemento no existe", () => {
    const { result } = renderHook(() => useElementHeight("header", 57));
    expect(result.current).toBe(57);
  });
});
