// The shapes the rest of the app uses. Screens never see the raw museum JSON.

/** One item in a result list (C1). Missing data is null, never undefined or "". */
export type ArtworkSummary = {
  id: number;
  title: string;
  creator: string | null;
  imageUrl: string | null;
  /** width / height of the web picture, null when unknown */
  imageAspectRatio: number | null;
};

/** One fact on the detail screen (C2). Only facts that have a value are in the list. */
export type ArtworkFact = { label: string; value: string };

export type ArtworkDetail = ArtworkSummary & {
  creationDate: string | null;
  /** Ordered label/value pairs; empty fields are already left out. */
  facts: ArtworkFact[];
  description: string | null;
  didYouKnow: string | null;
  tombstone: string | null;
  /** The artwork's page on clevelandart.org */
  webUrl: string | null;
};

export type SearchPage = {
  total: number;
  items: ArtworkSummary[];
};

/**
 * Why a request failed, in terms the UI can explain. The raw error text is never shown (C4).
 * - offline: no connection or the request never reached the museum
 * - timeout: the museum did not answer in time
 * - server: the museum answered with an error (5xx, 4xx other than 404)
 * - notFound: the artwork does not exist (404)
 * - rejected: the museum refused this request (400/403/422), e.g. its firewall blocks text like "<script>"
 * - badData: the answer was not the JSON we expected
 */
export type ApiErrorKind = 'offline' | 'timeout' | 'server' | 'notFound' | 'rejected' | 'badData';
