// db/schema.ts – what the app stores on the phone (D12). Everything else is fetched from the museum.
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** Saved works (C3). One row per saved artwork, with everything needed to show it offline. */
export const savedArtworks = sqliteTable('saved_artworks', {
  /** Museum artwork id */
  id: integer('id').primaryKey(),
  title: text('title').notNull(),
  creator: text('creator'),
  creationDate: text('creation_date'),
  /** Remote web picture (about 900 px) */
  imageUrl: text('image_url'),
  imageAspectRatio: real('image_aspect_ratio'),
  /** File name of the picture copy in the app's document folder, so it opens without a network.
   *  Only the name is stored: the folder path can change when the app is updated (iOS). */
  localImageFile: text('local_image_file'),
  /** The full ArtworkDetail as JSON (facts, description…) for the offline detail screen */
  detailJson: text('detail_json'),
  /** Unix time in ms; newest first in the Saved list */
  savedAt: integer('saved_at').notNull(),
});

/** App settings and continuity (C5, Mikko). A single row with id = 1. */
export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(),
  highContrast: integer('high_contrast', { mode: 'boolean' }).notNull().default(false),
  dataSaver: integer('data_saver', { mode: 'boolean' }).notNull().default(false),
  /** The last search, restored after a restart */
  lastQuery: text('last_query').notNull().default(''),
});

export type SavedArtworkRow = typeof savedArtworks.$inferSelect;
export type NewSavedArtworkRow = typeof savedArtworks.$inferInsert;
export type SettingsRow = typeof settings.$inferSelect;
