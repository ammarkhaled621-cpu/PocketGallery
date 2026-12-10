// db/savedRepo.ts – all reads and writes of saved works (C3). Screens never import this directly.
import { desc, eq } from 'drizzle-orm';
import type { ArtworkDetail, ArtworkSummary } from '../api/types';
import { db } from './client';
import { savedArtworks, type SavedArtworkRow } from './schema';

/** Query for the Saved list, newest first. Used with useLiveQuery so the list updates by itself. */
export function savedListQuery() {
  return db.select().from(savedArtworks).orderBy(desc(savedArtworks.savedAt));
}

/** Query that returns the row for one artwork (empty when it is not saved). */
export function savedByIdQuery(id: number) {
  return db.select().from(savedArtworks).where(eq(savedArtworks.id, id));
}

export async function getSaved(id: number): Promise<SavedArtworkRow | undefined> {
  const rows = await savedByIdQuery(id);
  return rows[0];
}

/** Saves an artwork. If it is already saved the row is replaced with the newer data. */
export async function saveArtwork(
  artwork: ArtworkSummary | ArtworkDetail,
  localImageFile: string | null,
): Promise<SavedArtworkRow> {
  const isDetail = 'facts' in artwork;
  const row: SavedArtworkRow = {
    id: artwork.id,
    title: artwork.title,
    creator: artwork.creator,
    creationDate: isDetail ? artwork.creationDate : null,
    imageUrl: artwork.imageUrl,
    imageAspectRatio: artwork.imageAspectRatio,
    localImageFile,
    detailJson: isDetail ? JSON.stringify(artwork) : null,
    savedAt: Date.now(),
  };
  await db
    .insert(savedArtworks)
    .values(row)
    .onConflictDoUpdate({ target: savedArtworks.id, set: { ...row, id: undefined } });
  return row;
}

/** Puts a removed row back exactly as it was (Undo, D6). */
export async function restoreSaved(row: SavedArtworkRow): Promise<void> {
  await db.insert(savedArtworks).values(row).onConflictDoNothing();
}

export async function setLocalImage(id: number, localImageFile: string | null): Promise<void> {
  await db.update(savedArtworks).set({ localImageFile }).where(eq(savedArtworks.id, id));
}

/** Removes a saved work and returns the removed row so it can be restored. */
export async function removeSaved(id: number): Promise<SavedArtworkRow | undefined> {
  const row = await getSaved(id);
  if (row) await db.delete(savedArtworks).where(eq(savedArtworks.id, id));
  return row;
}

export async function allLocalImageFiles(): Promise<string[]> {
  const rows = await db.select({ file: savedArtworks.localImageFile }).from(savedArtworks);
  return rows.map((r) => r.file).filter((f): f is string => !!f);
}

/** Turns a stored row back into the shapes the UI uses. Bad JSON falls back to the basic fields. */
export function rowToSummary(row: SavedArtworkRow): ArtworkSummary {
  return {
    id: row.id,
    title: row.title,
    creator: row.creator,
    imageUrl: row.imageUrl,
    imageAspectRatio: row.imageAspectRatio,
  };
}

export function rowToDetail(row: SavedArtworkRow): ArtworkDetail {
  const base: ArtworkDetail = {
    ...rowToSummary(row),
    creationDate: row.creationDate,
    facts: [],
    description: null,
    didYouKnow: null,
    tombstone: null,
    webUrl: null,
  };
  if (!row.detailJson) return base;
  try {
    const parsed = JSON.parse(row.detailJson) as Partial<ArtworkDetail>;
    return {
      ...base,
      creationDate: parsed.creationDate ?? base.creationDate,
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      description: parsed.description ?? null,
      didYouKnow: parsed.didYouKnow ?? null,
      tombstone: parsed.tombstone ?? null,
      webUrl: parsed.webUrl ?? null,
    };
  } catch {
    return base;
  }
}
