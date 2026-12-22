import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBackdropLayers } from "./useBackdropLayers";

describe("useBackdropLayers", () => {
  beforeEach(() => {
    vi.stubGlobal("Image", class { src = ""; decode = vi.fn(async () => undefined); });
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("monta la imagen de la categoría y conserva la anterior solo durante el fundido", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { result, rerender } = renderHook(({ id }) => useBackdropLayers(id), { initialProps: { id: "todas" } });
    await waitFor(() => expect(result.current).toHaveLength(1));
    expect(result.current[0]?.url).toContain("todas");

    rerender({ id: "mouse" });
    await waitFor(() => expect(result.current).toHaveLength(2));
    expect(result.current[1]?.url).toContain("mouse");

    await act(async () => { await vi.advanceTimersByTimeAsync(800); });
    expect(result.current).toHaveLength(1);
    expect(result.current[0]?.url).toContain("mouse");
    vi.useRealTimers();
  });

  it("si la imagen no decodifica, no monta nada (queda el fondo de respaldo)", async () => {
    vi.stubGlobal("Image", class { src = ""; decode = vi.fn(async () => { throw new Error("x"); }); });
    const { result } = renderHook(() => useBackdropLayers("sillas"));
    await new Promise((r) => setTimeout(r, 50));
    expect(result.current).toHaveLength(0);
  });
});

describe("useBackdropLayers en pantallas chicas", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no descarga ni monta nada cuando el fondo está oculto", async () => {
    const decode = vi.fn(async () => undefined);
    vi.stubGlobal("Image", class { src = ""; decode = decode; });
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const { result } = renderHook(() => useBackdropLayers("carrito"));
    await new Promise((r) => setTimeout(r, 50));
    expect(result.current).toHaveLength(0);
    expect(decode).not.toHaveBeenCalled();
  });
});
