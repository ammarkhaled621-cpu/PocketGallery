// hooks/useArtworkSearch.ts – the view-model of the Search screen (MVVM, D13).
// Holds the query, results and every state the screen shows (D8). Talks to api/, never to fetch.
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError, PAGE_SIZE, searchArtworks } from '../api/museum';
import type { ApiErrorKind, ArtworkSummary } from '../api/types';
import { errorKindOf } from './errorMessages';
import { useDebouncedValue } from './useDebouncedValue';
import { useIsOffline } from './useNetworkStatus';
import { useSettings } from './useSettings';

/** Search starts this long after the last key press (D2). */
export const SEARCH_DEBOUNCE_MS = 600;
export const MIN_QUERY_LENGTH = 2;

/** Letters and digits only: "&&&" or "!!" would otherwise return the whole collection. */
export function meaningfulLength(q: string): number {
  return q.replace(/[\s!-\/:-@[-`{-~]/g, '').length;
}

export type SearchStatus = 'idle' | 'tooShort' | 'loading' | 'success' | 'empty' | 'error';
export type MoreStatus = 'idle' | 'loading' | 'error';

export type SearchState = {
  status: SearchStatus;
  /** The query the shown results belong to */
  resultsFor: string;
  items: ArtworkSummary[];
  total: number;
  errorKind: ApiErrorKind | null;
  moreStatus: MoreStatus;
  moreErrorKind: ApiErrorKind | null;
};

const initialState: SearchState = {
  status: 'idle',
  resultsFor: '',
  items: [],
  total: 0,
  errorKind: null,
  moreStatus: 'idle',
  moreErrorKind: null,
};

export function useArtworkSearch() {
  const { settings, setLastQuery } = useSettings();
  // Continuity (Mikko): start with the last search from the database.
  const [query, setQuery] = useState(settings.lastQuery);
  const [state, setState] = useState<SearchState>(initialState);
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);

  /** Only one request at a time: a new search cancels the old one and any "load more" (C8). */
  const controllerRef = useRef<AbortController | null>(null);
  const lastRunRef = useRef<string | null>(null);

  const cancelRunning = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  };

  const run = useCallback(
    async (raw: string, force = false) => {
      const q = raw.trim();
      if (!force && q === lastRunRef.current) return;
      lastRunRef.current = q;
      cancelRunning();

      if (q.length === 0) {
        setState(initialState);
        setLastQuery('');
        return;
      }
      if (meaningfulLength(q) < MIN_QUERY_LENGTH) {
        setState({ ...initialState, status: 'tooShort' });
        return;
      }

      setLastQuery(q);
      const controller = new AbortController();
      controllerRef.current = controller;
      setState((s) => ({ ...s, status: 'loading', errorKind: null, moreStatus: 'idle', moreErrorKind: null }));
      try {
        const page = await searchArtworks(q, 0, PAGE_SIZE, controller.signal);
        if (controller.signal.aborted) return;
        setState({
          ...initialState,
          status: page.items.length === 0 ? 'empty' : 'success',
          resultsFor: q,
          items: page.items,
          total: page.total,
        });
      } catch (e) {
        if (isAbortError(e) || controller.signal.aborted) return; // replaced by a newer search
        // Keep old results out of view: they belong to another query.
        setState({ ...initialState, status: 'error', resultsFor: q, errorKind: errorKindOf(e) });
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    },
    [setLastQuery],
  );

  // Search after a pause in typing.
  useEffect(() => {
    run(debouncedQuery);
  }, [debouncedQuery, run]);

  // Cancel whatever is running when the screen goes away.
  useEffect(() => cancelRunning, []);

  /** The keyboard's Search key: run now, without waiting for the pause. */
  const submit = useCallback(() => run(query), [query, run]);

  /** "Try again" after an error. */
  const retry = useCallback(() => run(query, true), [query, run]);

  // Mikko on the bus: when the connection comes back after a network error, search again by itself.
  const offline = useIsOffline();
  const wasOffline = useRef(offline);
  useEffect(() => {
    const cameBack = wasOffline.current && !offline;
    wasOffline.current = offline;
    if (cameBack && state.status === 'error' && (state.errorKind === 'offline' || state.errorKind === 'timeout')) {
      retry();
    }
  }, [offline, state.status, state.errorKind, retry]);

  const clear = useCallback(() => {
    setQuery('');
    run('');
  }, [run]);

  const hasMore = state.status === 'success' && state.items.length < state.total;

  const loadMore = useCallback(async () => {
    if (!hasMore || state.moreStatus === 'loading' || controllerRef.current) return;
    const q = state.resultsFor;
    const controller = new AbortController();
    controllerRef.current = controller;
    setState((s) => ({ ...s, moreStatus: 'loading', moreErrorKind: null }));
    try {
      const page = await searchArtworks(q, state.items.length, PAGE_SIZE, controller.signal);
      if (controller.signal.aborted) return;
      setState((s) => {
        if (s.resultsFor !== q) return s;
        const seen = new Set(s.items.map((i) => i.id));
        const fresh = page.items.filter((i) => !seen.has(i.id));
        const items = [...s.items, ...fresh];
        // If the museum sends nothing new, stop offering "Load more" instead of looping.
        const total = page.items.length === 0 || fresh.length === 0 ? items.length : page.total;
        return { ...s, items, total, moreStatus: 'idle' };
      });
    } catch (e) {
      if (isAbortError(e) || controller.signal.aborted) return;
      setState((s) => ({ ...s, moreStatus: 'error', moreErrorKind: errorKindOf(e) }));
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, [hasMore, state.moreStatus, state.resultsFor, state.items.length]);

  return { query, setQuery, submit, retry, clear, loadMore, hasMore, ...state };
}
