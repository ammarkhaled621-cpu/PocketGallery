CREATE TABLE `saved_artworks` (
	`id` integer PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`creator` text,
	`creation_date` text,
	`image_url` text,
	`image_aspect_ratio` real,
	`local_image_file` text,
	`detail_json` text,
	`saved_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`high_contrast` integer DEFAULT false NOT NULL,
	`data_saver` integer DEFAULT false NOT NULL,
	`last_query` text DEFAULT '' NOT NULL
);
