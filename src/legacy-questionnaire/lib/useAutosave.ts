import { useEffect, useRef } from "react";

/**
 * Persist form values to localStorage and (optionally) POST a draft to a
 * backend endpoint. Designed so the supporter can leave and resume.
 *
 * The network call is debounced and silently swallows errors, the local
 * copy is the source of truth for resume.
 */
export function useAutosave<T extends object>(
  key: string,
  values: T,
  options: {
    enabled?: boolean;
    draftEndpoint?: string | undefined;
    debounceMs?: number;
  } = {},
) {
  const { enabled = true, draftEndpoint, debounceMs = 600 } = options;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(values));
    } catch {
      /* private mode, quota, etc., fall through. */
    }

    if (!draftEndpoint) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      void fetch(draftEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, values, savedAt: new Date().toISOString() }),
        keepalive: true,
      }).catch(() => {
        /* swallow; local copy remains. */
      });
    }, debounceMs);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [key, values, enabled, draftEndpoint, debounceMs]);
}

export function loadDraft<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function clearDraft(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
