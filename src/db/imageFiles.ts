// db/imageFiles.ts – keeps a copy of each saved work's picture on the phone, so Saved works
// open without a network (C3, Mikko). Part of the data layer: no UI here.
import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';

const folder = () => new Directory(Paths.document, 'saved-images');

function ensureFolder(): Directory {
  const dir = folder();
  if (!dir.exists) dir.create({ idempotent: true, intermediates: true });
  return dir;
}

/**
 * Stores the picture for an artwork and returns its local file:// uri, or null if it could not be stored.
 * First tries to copy the picture that expo-image already has in its cache (no extra data use);
 * only downloads it when it is not cached.
 */
export async function storeImageForOffline(artworkId: number, imageUrl: string | null): Promise<string | null> {
  if (!imageUrl) return null;
  try {
    const dir = ensureFolder();
    const target = new File(dir, `${artworkId}.jpg`);
    if (target.exists) target.delete();

    const cachedPath = await Image.getCachePathAsync(imageUrl).catch(() => null);
    if (cachedPath) {
      const cached = new File(cachedPath.startsWith('file://') ? cachedPath : `file://${cachedPath}`);
      if (cached.exists) {
        await cached.copy(target);
        return target.uri;
      }
    }
    const downloaded = await File.downloadFileAsync(imageUrl, target, { idempotent: true });
    return downloaded.uri;
  } catch {
    return null; // The work is still saved; its picture just needs the network.
  }
}

export function deleteStoredImage(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Nothing to do: a leftover file is removed by cleanupOrphanImages on the next start.
  }
}

/** Deletes picture files that no saved work points to (e.g. app closed during an Undo window). */
export function cleanupOrphanImages(keepUris: string[]): void {
  try {
    const dir = folder();
    if (!dir.exists) return;
    // Compare file names, not full uris: uri spelling (file:// vs file:///) can differ between APIs.
    const keep = new Set(keepUris.map((u) => u.split('/').pop()));
    for (const item of dir.list()) {
      if (item instanceof File && !keep.has(item.name)) item.delete();
    }
  } catch {
    // Cleanup is best effort.
  }
}
