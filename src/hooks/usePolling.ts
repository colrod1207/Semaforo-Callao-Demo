import { useEffect, useRef, useState } from 'react';

interface PollingState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

// Ejecuta fetcher() de inmediato y luego cada intervalMs, mientras el componente esté montado.
export function usePolling<T>(fetcher: () => Promise<T>, intervalMs: number): PollingState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    let activo = true;

    const ejecutar = async () => {
      try {
        const resultado = await fetcherRef.current();
        if (activo) {
          setData(resultado);
          setError(null);
        }
      } catch (err) {
        if (activo) {
          setError(err instanceof Error ? err.message : 'Error desconocido');
        }
      } finally {
        if (activo) setLoading(false);
      }
    };

    ejecutar();
    const id = setInterval(ejecutar, intervalMs);

    return () => {
      activo = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { data, error, loading };
}
