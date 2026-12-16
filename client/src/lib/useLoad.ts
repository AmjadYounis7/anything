import { useCallback, useEffect, useState } from 'react';

/** Runs an async loader and tracks loading and error states. `reload` runs it again. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [n, setN] = useState(0);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: undefined }));
    load().then(
      (data) => live && setState({ data, loading: false }),
      (err: Error) => live && setState({ error: err.message || 'Something went wrong.', loading: false }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);

  const reload = useCallback(() => setN((x) => x + 1), []);
  return { ...state, reload };
}

/** A short pause so first-load skeletons show the way they will against the real API. */
export const firstLoad = <T,>(value: () => T, ms = 350) => new Promise<T>((r) => setTimeout(() => r(value()), ms));
