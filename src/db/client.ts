// db/client.ts – opens the SQLite file once and wraps it in Drizzle.
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import * as schema from './schema';

// enableChangeListener lets useLiveQuery update the Saved list as soon as a row changes.
const sqlite = openDatabaseSync('pocket-gallery.db', { enableChangeListener: true });

export const db = drizzle(sqlite, { schema });
export type Db = typeof db;
