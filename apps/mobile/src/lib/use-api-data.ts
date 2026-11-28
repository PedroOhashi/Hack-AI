import { useCallback, useEffect, useRef, useState } from 'react';

interface ApiDataState<T> {
  data: T | null;
  error: string;
  loading: boolean;
}

/**
 * Carrega dados da API na montagem e expõe `reload` para atualizar.
 * O fetch roda via .then/.catch (os setStates acontecem assíncronamente,
 * fora do corpo do efeito — exigência do react-hooks/set-state-in-effect).
 */
export function useApiData<T>(fetcher: () => Promise<T>) {
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const [state, setState] = useState<ApiDataState<T>>({
    data: null,
    error: '',
    loading: true,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, error: '', loading: false });
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setState({
            data: null,
            error: e instanceof Error ? e.message : 'Erro inesperado.',
            loading: false,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setTick((t) => t + 1);
  }, []);

  return { ...state, reload };
}
