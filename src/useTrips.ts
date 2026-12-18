import { useEffect, useState, useReducer, useRef } from 'react';
import type { BookingRecord, CharterInquiry } from './types/tours';

type Trip = BookingRecord | CharterInquiry;
export type Session = {
  userId?: string | null;
  isLoaded: boolean;
  getToken: () => Promise<string | null>;
};

export function useTrips(session: Session, visible: boolean) {
  const { userId, isLoaded, getToken } = session;
  const tokenReader = useRef(getToken);
  useEffect(() => {
    tokenReader.current = getToken;
  }, [getToken]);
  const [rows, setRows] = useState<Trip[]>();
  const [error, setError] = useState(false);
  const [revision, refresh] = useReducer((n) => n + 1, 0);
  const pending = useRef(new Map<string, { id: string; reference: string }>());
  useEffect(() => {
    if (!userId || !isLoaded) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const token = await tokenReader.current();
        if (!token) throw new Error();
        const res = await fetch('/api/bookings?scope=mine', {
          headers: { Authorization: 'Bearer ' + token },
          signal,
          cache: 'no-store',
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error();
        if (!signal.aborted) {
          setRows(data);
          setError(false);
        }
      } catch {
        if (!signal.aborted) setError(true);
      }
    }
    void load();
    window.addEventListener('focus', refresh);
    const timer = visible
      ? setInterval(() => {
          if (!document.hidden) refresh();
        }, 60000)
      : undefined;
    return () => {
      controller.abort();
      window.removeEventListener('focus', refresh);
      clearInterval(timer);
    };
  }, [userId, isLoaded, revision, visible]);

  async function save(record: Trip) {
    if (!isLoaded) throw new Error();
    const token = userId ? await getToken() : null;
    if (userId && !token) throw new Error();
    // Preserve the request ID and receipt reference if the response was lost.
    const fingerprint = JSON.stringify({ ...record, reference: undefined, createdAt: undefined });
    const identity = pending.current.get(fingerprint) ?? {
      id: crypto.randomUUID(),
      reference: record.reference,
    };
    pending.current.set(fingerprint, identity);
    const saved = { ...record, ...identity };
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(saved),
      signal: AbortSignal.timeout(20000),
    });
    const result = await res.json();
    if (!res.ok || result.id !== saved.id) throw new Error();
    pending.current.delete(fingerprint);
    if (userId) refresh();
    return { ...identity, payToken: result.payToken as string | undefined };
  }

  return {
    save,
    refresh,
    error,
    loading: !isLoaded || (!!userId && !rows && !error),
    tours: rows?.filter((x): x is BookingRecord => 'tourId' in x) ?? [],
    combos: rows?.filter((x): x is CharterInquiry => 'stops' in x) ?? [],
  };
}
