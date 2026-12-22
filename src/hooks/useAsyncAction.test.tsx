import { act, renderHook } from "@testing-library/react";
import { useAsyncAction } from "./useAsyncAction";

describe("useAsyncAction", () => {
  it("ignora una segunda ejecución mientras la primera sigue en curso", async () => {
    const { result } = renderHook(() => useAsyncAction());
    let release: () => void = () => undefined;
    const slow = vi.fn(() => new Promise<void>((resolve) => { release = resolve; }));

    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    act(() => {
      first = result.current.run(slow);
      second = result.current.run(slow); // llega antes de que React vuelva a renderizar
    });
    expect(result.current.pending).toBe(true);
    await act(async () => { release(); });
    expect(await first).toBe(true);
    expect(await second).toBe(false);
    expect(slow).toHaveBeenCalledTimes(1);
    expect(result.current.pending).toBe(false);
  });

  it("permite reintentar después de un error y limpia el mensaje", async () => {
    const { result } = renderHook(() => useAsyncAction());
    await act(async () => { await result.current.run(async () => { throw new Error("Falló"); }); });
    expect(result.current.error).toBe("Falló");
    await act(async () => { await result.current.run(async () => undefined); });
    expect(result.current.error).toBeNull();
    await act(async () => { await result.current.run(async () => { throw new Error("Otra vez"); }); });
    act(() => result.current.reset());
    expect(result.current.error).toBeNull();
  });
});
