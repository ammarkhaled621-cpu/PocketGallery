// Break-it logic of the search view-model: fast typing, stale requests, repeated taps, odd input,
// errors and the automatic retry when the network comes back. The API module is mocked.
import { act, renderHook } from '@testing-library/react-native';
import { ApiError } from '../../api/museum';
import { SEARCH_DEBOUNCE_MS, useArtworkSearch } from '../useArtworkSearch';

const mockSearch = jest.fn();
jest.mock('../../api/museum', () => {
  const actual = jest.requireActual('../../api/museum');
  return { ...actual, searchArtworks: (...args: unknown[]) => mockSearch(...args) };
});

const mockSetLastQuery = jest.fn();
let mockLastQuery = '';
jest.mock('../useSettings', () => ({
  useSettings: () => ({ settings: { lastQuery: mockLastQuery, dataSaver: false, highContrast: false }, setLastQuery: mockSetLastQuery }),
}));

let mockOffline = false;
jest.mock('../useNetworkStatus', () => ({ useIsOffline: () => mockOffline }));

const item = (id: number) => ({ id, title: `Work ${id}`, creator: null, imageUrl: null, imageAspectRatio: null });
const page = (from: number, n: number, total: number) => ({ total, items: Array.from({ length: n }, (_, i) => item(from + i)) });

/** A request that waits until we resolve it, and rejects with AbortError when cancelled. */
function controllable() {
  let resolve!: (v: unknown) => void;
  const calls: { query: string; signal: AbortSignal }[] = [];
  mockSearch.mockImplementation((query: string, _skip: number, _limit: number, signal: AbortSignal) => {
    calls.push({ query, signal });
    return new Promise((res, rej) => {
      resolve = res;
      signal.addEventListener('abort', () => {
        const e = new Error('aborted');
        e.name = 'AbortError';
        rej(e);
      });
    });
  });
  return { calls, resolve: (v: unknown) => resolve(v) };
}

beforeEach(() => {
  jest.useFakeTimers();
  mockSearch.mockReset();
  mockSetLastQuery.mockReset();
  mockLastQuery = '';
  mockOffline = false;
});
afterEach(() => jest.useRealTimers());

async function wait(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

it('fast typing sends one request, for the final word only', async () => {
  mockSearch.mockResolvedValue(page(1, 3, 3));
  const { result } = await renderHook(() => useArtworkSearch());
  for (const q of ['c', 'ca', 'cat']) {
    await act(() => result.current.setQuery(q));
    await wait(100);
  }
  await wait(SEARCH_DEBOUNCE_MS);
  expect(mockSearch).toHaveBeenCalledTimes(1);
  expect(mockSearch.mock.calls[0][0]).toBe('cat');
  expect(result.current.status).toBe('success');
  expect(mockSetLastQuery).toHaveBeenLastCalledWith('cat');
});

it('a new search cancels the old one; old results never appear', async () => {
  const req = controllable();
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('cat'));
  await wait(SEARCH_DEBOUNCE_MS);
  await act(() => result.current.setQuery('dog'));
  await wait(SEARCH_DEBOUNCE_MS);
  expect(req.calls.map((c) => c.query)).toEqual(['cat', 'dog']);
  expect(req.calls[0].signal.aborted).toBe(true);
  await act(async () => req.resolve(page(100, 2, 2)));
  expect(result.current.resultsFor).toBe('dog');
  expect(result.current.items.map((i) => i.id)).toEqual([100, 101]);
});

it('tapping "Load more" five times fast loads one page', async () => {
  mockSearch.mockResolvedValueOnce(page(1, 20, 45));
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('cat'));
  await wait(SEARCH_DEBOUNCE_MS);
  expect(result.current.items).toHaveLength(20);

  const req = controllable();
  await act(() => {
    for (let i = 0; i < 5; i++) result.current.loadMore();
  });
  expect(req.calls).toHaveLength(1);
  await act(async () => req.resolve(page(21, 20, 45)));
  expect(result.current.items).toHaveLength(40);
  expect(result.current.hasMore).toBe(true);
});

it('punctuation-only input does not search the whole collection', async () => {
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('&&&'));
  await wait(SEARCH_DEBOUNCE_MS);
  expect(mockSearch).not.toHaveBeenCalled();
  expect(result.current.status).toBe('tooShort');
});

it('no results gives the empty state', async () => {
  mockSearch.mockResolvedValue({ total: 0, items: [] });
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('zzqqxx'));
  await wait(SEARCH_DEBOUNCE_MS);
  expect(result.current.status).toBe('empty');
});

it('a refused search (firewall 403) is an error the user can act on', async () => {
  mockSearch.mockRejectedValue(new ApiError('rejected', 'HTTP 403'));
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('<script>'));
  await wait(SEARCH_DEBOUNCE_MS);
  expect(result.current.status).toBe('error');
  expect(result.current.errorKind).toBe('rejected');
});

it('restores the last search and retries by itself when the network comes back', async () => {
  mockLastQuery = 'bird';
  mockOffline = true;
  mockSearch.mockRejectedValueOnce(new ApiError('offline'));
  const { result, rerender } = await renderHook(() => useArtworkSearch());
  expect(result.current.query).toBe('bird');
  await wait(0);
  expect(result.current.status).toBe('error');
  expect(result.current.errorKind).toBe('offline');

  mockSearch.mockResolvedValueOnce(page(1, 5, 5));
  mockOffline = false;
  await rerender({});
  await wait(0);
  expect(mockSearch).toHaveBeenCalledTimes(2);
  expect(result.current.status).toBe('success');
});

it('clearing the search cancels the request and forgets the last search', async () => {
  const req = controllable();
  const { result } = await renderHook(() => useArtworkSearch());
  await act(() => result.current.setQuery('cat'));
  await wait(SEARCH_DEBOUNCE_MS);
  await act(() => result.current.clear());
  expect(req.calls[0].signal.aborted).toBe(true);
  expect(result.current.status).toBe('idle');
  expect(mockSetLastQuery).toHaveBeenLastCalledWith('');
});
