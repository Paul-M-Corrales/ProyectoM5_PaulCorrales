import { useCallback, useState } from "react";
import { errorMessage } from "../utils/errors";

/** Estado de envío y error para formularios y botones. */
export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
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
      setPending(false);
    }
  }, []);

  return { pending, error, run };
}
