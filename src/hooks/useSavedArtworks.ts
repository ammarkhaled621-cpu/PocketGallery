// hooks/useSavedArtworks.ts – save, remove with Undo, and the live Saved list (C3, D6).
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ArtworkDetail, ArtworkSummary } from '../api/types';
import { shortTitle } from '../components/labels';
import { deleteStoredImage, localImageUri, storedImageFileFor, storeImageForOffline } from '../db/imageFiles';
import {
  getSaved,
  removeSaved,
  restoreSaved,
  rowToSummary,
  saveArtwork,
  savedByIdQuery,
  savedListQuery,
  setLocalImage,
} from '../db/savedRepo';
import { useToast } from './useToast';

export type SavedItem = ArtworkSummary & { localImageUri: string | null; savedAt: number };

/**
 * Shared remove-with-Undo (D6). The picture file is deleted only when the Undo time is over and the
 * work has not been saved again in the meantime. Repeated fast taps on Remove are ignored.
 */
function useRemoveWithUndo() {
  const toast = useToast();
  const inFlight = useRef(new Set<number>());
  return useCallback(
    async (id: number, title: string): Promise<boolean> => {
      if (inFlight.current.has(id)) return false;
      inFlight.current.add(id);
      try {
        const row = await removeSaved(id);
        if (!row) return true;
        toast({
          message: `Removed “${shortTitle(title)}” from saved works`,
          actionLabel: 'Undo',
          onAction: () => {
            // The picture may have finished copying after the row was read: look for it by id.
            const restored = { ...row, localImageFile: row.localImageFile ?? storedImageFileFor(id) };
            restoreSaved(restored).catch(() => toast({ message: 'Could not undo. Please save the artwork again.' }));
          },
          onExpire: () => {
            getSaved(id)
              .then((again) => {
                if (!again) deleteStoredImage(row.localImageFile ?? storedImageFileFor(id));
              })
              .catch(() => {});
          },
        });
        return true;
      } catch {
        toast({ message: 'Could not remove the artwork. Please try again.' });
        return false;
      } finally {
        inFlight.current.delete(id);
      }
    },
    [toast],
  );
}

/** The Saved list, updated live from the database. */
export function useSavedList() {
  const { data, error, updatedAt } = useLiveQuery(savedListQuery());
  const remove = useRemoveWithUndo();
  const items: SavedItem[] = useMemo(
    () =>
      (data ?? []).map((row) => ({
        ...rowToSummary(row),
        localImageUri: localImageUri(row.localImageFile),
        savedAt: row.savedAt,
      })),
    [data],
  );
  const status: 'loading' | 'error' | 'success' = error ? 'error' : updatedAt ? 'success' : 'loading';
  return { items, status, remove };
}

/** Save state and actions for one artwork (detail screen). */
export function useSavedArtwork(id: number) {
  const { data } = useLiveQuery(savedByIdQuery(id), [id]);
  const isSaved = (data?.length ?? 0) > 0;
  const savedRow = data?.[0];
  const toast = useToast();
  const remove = useRemoveWithUndo();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false); // guards against fast repeated taps before React re-renders

  const save = useCallback(
    async (artwork: ArtworkSummary | ArtworkDetail) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        await saveArtwork(artwork, null);
        toast({ message: `Saved “${shortTitle(artwork.title)}”. It opens without a network too.` });
        // Keep a copy of the picture for offline use; the save itself is already done.
        storeImageForOffline(artwork.id, artwork.imageUrl)
          .then((file) => (file ? setLocalImage(artwork.id, file) : undefined))
          .catch(() => {});
      } catch {
        toast({ message: 'Could not save the artwork. Please try again.' });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [toast],
  );

  const unsave = useCallback(
    async (title: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        await remove(id, title);
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [id, remove],
  );

  return {
    isSaved,
    busy,
    localImageUri: localImageUri(savedRow?.localImageFile),
    save,
    unsave,
  };
}
