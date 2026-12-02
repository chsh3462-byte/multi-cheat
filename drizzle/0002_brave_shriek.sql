CREATE INDEX `chat_room_created` ON `chat` (`room`,`created`);--> statement-breakpoint
CREATE INDEX `presence_room_updated` ON `presence` (`room`,`updated`);