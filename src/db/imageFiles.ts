// db/imageFiles.ts – keeps a copy of each saved work's picture on the phone, so Saved works
// open without a network (C3, Mikko). Part of the data layer: no UI here.
// The database stores only the file name; the full uri is rebuilt here because the
// document folder's path can change when the app is updated.
import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';

const folder = () => new Directory(Paths.document, 'saved-images');

function ensureFolder(): Directory {
  const dir = folder();
  if (!dir.exists) dir.create({ idempotent: true, intermediates: true });
  return dir;
}

/** The file:// uri of a stored picture, or null if the file is missing. */
export function localImageUri(fileName: string | null | undefined): string | null {
  if (!fileName) return null;
  try {
    const file = new File(folder(), fileName);
    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
}

/** File name of the picture stored for an artwork, or null if there is none. */
export function storedImageFileFor(artworkId: number): string | null {
  const fileName = `${artworkId}.jpg`;
  return localImageUri(fileName) ? fileName : null;
}

/**
 * Stores the picture for an artwork and returns the stored file name, or null if it could not be stored.
 * First copies the picture expo-image already has in its cache (no extra data use);
 * only downloads it when it is not cached.
 */
export async function storeImageForOffline(artworkId: number, imageUrl: string | null): Promise<string | null> {
  if (!imageUrl) return null;
  const fileName = `${artworkId}.jpg`;
  try {
    const dir = ensureFolder();
    const target = new File(dir, fileName);
    if (target.exists) target.delete();

    const cachedPath = await Image.getCachePathAsync(imageUrl).catch(() => null);
    if (cachedPath) {
      const cached = new File(cachedPath.startsWith('file://') ? cachedPath : `file://${cachedPath}`);
      if (cached.exists) {
        await cached.copy(target);
        return fileName;
      }
    }
    await File.downloadFileAsync(imageUrl, target, { idempotent: true });
    return fileName;
  } catch {
    return null; // The work is still saved; its picture just needs the network.
  }
}

export function deleteStoredImage(fileName: string | null | undefined): void {
  if (!fileName) return;
  try {
    const file = new File(folder(), fileName);
    if (file.exists) file.delete();
  } catch {
    // A leftover file is removed by cleanupOrphanImages on the next start.
  }
}

/** Deletes picture files that no saved work points to (e.g. app closed during an Undo window). */
export function cleanupOrphanImages(keepFiles: string[]): void {
  try {
    const dir = folder();
    if (!dir.exists) return;
    const keep = new Set(keepFiles);
    for (const item of dir.list()) {
      if (item instanceof File && !keep.has(item.name)) item.delete();
    }
  } catch {
    // Cleanup is best effort.
  }
}
