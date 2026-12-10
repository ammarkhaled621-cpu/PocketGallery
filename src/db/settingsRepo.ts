// db/settingsRepo.ts – reads and writes the single settings row (C5, continuity).
import { eq } from 'drizzle-orm';
import { db } from './client';
import { settings, type SettingsRow } from './schema';

const ROW_ID = 1;

export type AppSettings = Omit<SettingsRow, 'id'>;

/** Defaults (D11): both settings off, so the first view is the ordinary app. */
export const DEFAULT_SETTINGS: AppSettings = { highContrast: false, dataSaver: false, lastQuery: '' };

export async function loadSettings(): Promise<AppSettings> {
  await db.insert(settings).values({ id: ROW_ID, ...DEFAULT_SETTINGS }).onConflictDoNothing();
  const rows = await db.select().from(settings).where(eq(settings.id, ROW_ID));
  const row = rows[0];
  if (!row) return DEFAULT_SETTINGS;
  return { highContrast: row.highContrast, dataSaver: row.dataSaver, lastQuery: row.lastQuery };
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<void> {
  await db.update(settings).set(patch).where(eq(settings.id, ROW_ID));
}
