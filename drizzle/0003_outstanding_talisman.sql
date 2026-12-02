CREATE TABLE `checkpoints` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`slot` integer NOT NULL,
	`payload` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `checkpoints_room` ON `checkpoints` (`room`);