// hooks/useDatabaseReady.ts – runs the Drizzle migrations once at start-up and tidies picture files.
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect } from 'react';
import { db } from '../db/client';
import { cleanupOrphanImages } from '../db/imageFiles';
import migrations from '../db/migrations/migrations';
import { allLocalImageFiles } from '../db/savedRepo';

export function useDatabaseReady(): { ready: boolean; failed: boolean } {
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    if (!success) return;
    allLocalImageFiles()
      .then(cleanupOrphanImages)
      .catch(() => {});
  }, [success]);

  return { ready: success, failed: !!error };
}
