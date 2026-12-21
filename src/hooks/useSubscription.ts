import { useEffect, useState } from "react";

export type Subscribe<T> = (onData: (data: T) => void, onError: (error: Error) => void) => () => void;

interface Result<T> {
  source: Subscribe<T> | null;
  data: T | undefined;
  error: Error | null;
}

/** Escucha en tiempo real. `subscribe` debe estar memorizado; null = no escuchar. */
export function useSubscription<T>(subscribe: Subscribe<T> | null) {
  const [result, setResult] = useState<Result<T>>({ source: null, data: undefined, error: null });

  useEffect(() => {
    if (!subscribe) return undefined;
    return subscribe(
      (data) => setResult({ source: subscribe, data, error: null }),
      (error) => setResult({ source: subscribe, data: undefined, error }),
    );
  }, [subscribe]);

  const current = result.source === subscribe;
  return {
    data: current ? result.data : undefined,
    error: current ? result.error : null,
    loading: subscribe !== null && !current,
  };
}
