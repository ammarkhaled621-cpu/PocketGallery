// api/museum.ts – the only place in the app that talks to the Cleveland Museum of Art (C6).
// This is the model layer of MVVM: it fetches, validates and maps the JSON into app types.
import type { ApiErrorKind, ArtworkDetail, ArtworkFact, ArtworkSummary, SearchPage } from './types';

export const BASE_URL = 'https://openaccess-api.clevelandart.org/api/artworks/';
export const DATA_SOURCE = 'Cleveland Museum of Art Open Access (CC0)';

/** Page size for search (D4). Small enough for Mikko's data plan, big enough to fill a screen. */
export const PAGE_SIZE = 20;
/** A request that takes longer than this counts as failed (Mikko's patchy bus connection). */
export const REQUEST_TIMEOUT_MS = 15_000;

/** Error with a kind the UI can turn into a friendly message. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, detail?: string) {
    super(detail ? `${kind}: ${detail}` : kind);
    this.name = 'ApiError';
    this.kind = kind;
  }
}

/** True when a request was cancelled on purpose (a newer search replaced it). Not an error for the user. */
export function isAbortError(e: unknown): boolean {
  return e instanceof Error && e.name === 'AbortError';
}

// ---------- raw API shapes: only the fields we read, all optional because the data is uneven ----------
type ApiImage = { url?: string; width?: string; height?: string };
type ApiArtwork = {
  id: number;
  title?: string | null;
  creators?: { description?: string | null }[] | null;
  images?: { web?: ApiImage | null } | null;
  creation_date?: string | null;
  current_location?: string | null;
  tombstone?: string | null;
  url?: string | null;
  type?: string | null;
  technique?: string | null;
  culture?: string[] | null;
  department?: string | null;
  measurements?: string | null;
  creditline?: string | null;
  description?: string | null;
  did_you_know?: string | null;
  accession_number?: string | null;
};

// ---------- small helpers ----------

/** Removes HTML tags and entities that appear in some text fields (e.g. <em> in descriptions). */
export function cleanText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .trim();
  return text.length > 0 ? text : null;
}

/** Titles and names are one line: line breaks inside them (they exist in the data) become spaces. */
export function cleanLine(value: unknown): string | null {
  const text = cleanText(value);
  return text ? text.replace(/\s+/g, ' ') : null;
}

function aspectRatio(img: ApiImage | null | undefined): number | null {
  // The API gives width and height as text, so turn them into numbers.
  const w = Number(img?.width);
  const h = Number(img?.height);
  return Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? w / h : null;
}

function toSummary(a: ApiArtwork): ArtworkSummary {
  const web = a.images?.web;
  return {
    id: a.id,
    title: cleanLine(a.title) ?? 'Untitled',
    creator: cleanLine(a.creators?.[0]?.description),
    imageUrl: typeof web?.url === 'string' && web.url.length > 0 ? web.url : null,
    imageAspectRatio: aspectRatio(web),
  };
}

function toDetail(a: ApiArtwork): ArtworkDetail {
  const facts: ArtworkFact[] = [];
  const add = (label: string, value: unknown) => {
    const text = Array.isArray(value)
      ? cleanText(value.filter((v) => typeof v === 'string').join(', '))
      : cleanText(value);
    if (text) facts.push({ label, value: text });
  };
  // Order: what it is → how it was made → where it comes from → where to see it (D5).
  add('Type', a.type);
  add('Technique', a.technique);
  add('Culture', a.culture);
  add('Size', a.measurements);
  add('Department', a.department);
  add('On view in gallery', a.current_location);
  add('Credit', a.creditline);
  add('Accession number', a.accession_number);

  return {
    ...toSummary(a),
    creationDate: cleanText(a.creation_date),
    facts,
    description: cleanText(a.description),
    didYouKnow: cleanText(a.did_you_know),
    tombstone: cleanText(a.tombstone),
    webUrl: typeof a.url === 'string' && a.url.startsWith('http') ? a.url : null,
  };
}

/**
 * fetch with cancel + timeout. The caller's signal cancels the request (stale search, C8);
 * our own timer turns a hanging request into a 'timeout' error.
 */
async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const onCallerAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', onCallerAbort);

  try {
    let response: Response;
    try {
      response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    } catch (e) {
      if (timedOut) throw new ApiError('timeout');
      if (signal?.aborted || isAbortError(e)) throw abortError();
      throw new ApiError('offline', e instanceof Error ? e.message : undefined);
    }
    if (response.status === 404) throw new ApiError('notFound');
    if ([400, 403, 422].includes(response.status)) throw new ApiError('rejected', `HTTP ${response.status}`);
    if (!response.ok) throw new ApiError('server', `HTTP ${response.status}`);
    try {
      return await response.json();
    } catch {
      if (timedOut) throw new ApiError('timeout');
      if (signal?.aborted) throw abortError();
      throw new ApiError('badData', 'invalid JSON');
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

function abortError(): Error {
  const e = new Error('Request cancelled');
  e.name = 'AbortError';
  return e;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isApiArtwork(v: unknown): v is ApiArtwork {
  return isObject(v) && typeof v.id === 'number';
}

/** Builds the search address. Exported for tests. */
export function searchUrl(query: string, skip: number, limit: number = PAGE_SIZE): string {
  return (
    BASE_URL +
    '?q=' + encodeURIComponent(query.trim()) +
    '&has_image=1&cc0=1' +
    '&skip=' + skip +
    '&limit=' + limit + // always send limit, or the API returns up to 1000 records
    '&fields=id,title,creators,images'
  );
}

/** Search artworks (C1). Returns { total, items }; throws ApiError or an AbortError. */
export async function searchArtworks(
  query: string,
  skip: number,
  limit: number = PAGE_SIZE,
  signal?: AbortSignal,
): Promise<SearchPage> {
  const json = await getJson(searchUrl(query, skip, limit), signal);
  if (!isObject(json) || !Array.isArray(json.data)) throw new ApiError('badData', 'search shape');
  const info = isObject(json.info) ? json.info : {};
  const items = json.data.filter(isApiArtwork).map(toSummary);
  const total = typeof info.total === 'number' ? info.total : items.length;
  return { total, items };
}

/** One artwork with all its facts (C2). */
export async function getArtwork(id: number, signal?: AbortSignal): Promise<ArtworkDetail> {
  const json = await getJson(BASE_URL + encodeURIComponent(String(id)), signal);
  if (!isObject(json) || !isApiArtwork(json.data)) throw new ApiError('badData', 'detail shape');
  return toDetail(json.data);
}
