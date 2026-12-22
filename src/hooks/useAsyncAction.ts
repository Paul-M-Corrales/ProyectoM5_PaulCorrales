import { useCallback, useRef, useState } from "react";
import { errorMessage } from "../utils/errors";

/** Estado de envío y error para formularios y botones. Ignora una nueva ejecución mientras otra sigue en curso. */
export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // El estado se actualiza al renderizar: este candado frena un segundo toque que llega antes.
  const running = useRef(false);

  const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setPending(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (caught) {
      // Los errores propios ya traen un mensaje legible; los de Firebase traen código.
      const own = caught instanceof Error && !("code" in caught);
      setError(own ? caught.message : errorMessage(caught));
      return false;
    } finally {
      running.current = false;
      setPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { pending, error, run, reset };
}
