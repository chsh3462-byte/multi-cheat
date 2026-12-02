CREATE TABLE `chat` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`peer` text NOT NULL,
	`name` text NOT NULL,
	`message` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `presence` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`payload` text NOT NULL,
	`updated` integer NOT NULL
);
