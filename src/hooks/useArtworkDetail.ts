// hooks/useArtworkDetail.ts – view-model of the detail screen.
// Shows the saved copy at once if there is one (works offline), then refreshes from the museum.
import { useCallback, useEffect, useRef, useState } from 'react';
import { getArtwork, isAbortError } from '../api/museum';
import type { ApiErrorKind, ArtworkDetail, ArtworkSummary } from '../api/types';
import { getSaved, rowToDetail } from '../db/savedRepo';
import { errorKindOf } from './errorMessages';

export type DetailStatus = 'loading' | 'success' | 'error';

export type DetailState = {
  /** Basic fields: available at once from the result list, the saved copy or the network */
  summary: ArtworkSummary | null;
  /** Full facts; null until loaded */
  detail: ArtworkDetail | null;
  status: DetailStatus;
  errorKind: ApiErrorKind | null;
  /** 'saved' = we are showing the copy stored on the phone (the network failed or is still loading) */
  source: 'network' | 'saved' | null;
};

export function useArtworkDetail(id: number, preview?: ArtworkSummary) {
  const [state, setState] = useState<DetailState>({
    summary: preview ?? null,
    detail: null,
    status: 'loading',
    errorKind: null,
    source: null,
  });
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState((s) => ({ ...s, status: 'loading', errorKind: null }));

    // 1. The saved copy, if any: no network needed (Mikko on the bus).
    let saved: ArtworkDetail | null = null;
    try {
      const row = await getSaved(id);
      if (row) saved = rowToDetail(row);
    } catch {
      // Ignore: we still try the network.
    }
    if (controller.signal.aborted) return;
    if (saved) {
      const s = saved;
      setState((prev) => ({ ...prev, summary: s, detail: s, source: 'saved' }));
    }

    // 2. Fresh data from the museum.
    try {
      const fresh = await getArtwork(id, controller.signal);
      if (controller.signal.aborted) return;
      setState({ summary: fresh, detail: fresh, status: 'success', errorKind: null, source: 'network' });
    } catch (e) {
      if (isAbortError(e) || controller.signal.aborted) return;
      if (saved) {
        // Not an error for the user: the saved copy is on screen.
        setState((prev) => ({ ...prev, status: 'success', errorKind: null, source: 'saved' }));
      } else {
        setState((prev) => ({ ...prev, status: 'error', errorKind: errorKindOf(e) }));
      }
    }
  }, [id]);

  useEffect(() => {
    load();
    return () => controllerRef.current?.abort();
  }, [load]);

  return { ...state, retry: load };
}
