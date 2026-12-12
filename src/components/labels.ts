// components/labels.ts – the words shown and read aloud for artworks (D5, D10).
import type { ArtworkSummary } from '../api/types';

/** Missing artist is said plainly instead of leaving a gap (D5). */
export function artistText(creator: string | null): string {
  return creator ?? 'Artist unknown';
}

/** Long titles are cut in short messages (toasts) so they never cover the screen. */
export function shortTitle(title: string, max = 48): string {
  return title.length > max ? `${title.slice(0, max - 1).trimEnd()}…` : title;
}

/** What the screen reader says for a picture. The API has no alt text, so we describe what we know. */
export function pictureLabel(a: Pick<ArtworkSummary, 'title' | 'creator'>): string {
  return a.creator ? `Picture of the artwork ${a.title}, by ${a.creator}` : `Picture of the artwork ${a.title}`;
}
