import { useState, useEffect, useCallback, useRef } from 'react';

export function useApi(fetcher, fallback, deps = [], pollMs = 0) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      if (mountedRef.current) setData(result);
    } catch (e) {
      console.warn('API error, using fallback:', e.message);
      if (mountedRef.current) {
        if (!data) setData(fallback);
        setError(e.message);
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  // Optional polling
  useEffect(() => {
    if (!pollMs) return;
    const id = setInterval(() => load(false), pollMs);
    return () => clearInterval(id);
  }, [load, pollMs]);

  return { data, loading, error, refresh: () => load(true) };
}

// Poll a simple health/status URL
export function useConnection(intervalMs = 10000) {
  const [connected, setConnected]   = useState(true);
  const [syncAgo, setSyncAgo]       = useState(0); // seconds since last successful sync

  useEffect(() => {
    let lastOk = Date.now();
    let timerID;

    const check = async () => {
      try {
        await fetch('/api/health', { signal: AbortSignal.timeout(3000) });
        lastOk = Date.now();
        setConnected(true);
      } catch {
        setConnected(false);
      }
    };

    const tick = () => {
      setSyncAgo(Math.round((Date.now() - lastOk) / 1000));
    };

    check();
    const pollID  = setInterval(check, intervalMs);
    const tickID  = setInterval(tick, 1000);
    return () => { clearInterval(pollID); clearInterval(tickID); };
  }, [intervalMs]);

  const label = connected
    ? syncAgo < 5  ? 'Cloud sync just now'
    : syncAgo < 60 ? `Cloud sync ${syncAgo}s ago`
    :                `Cloud sync ${Math.round(syncAgo / 60)}m ago`
    : 'Disconnected';

  return { connected, label };
}
