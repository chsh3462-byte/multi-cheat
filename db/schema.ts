import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const rooms = sqliteTable('rooms', {id:text('id').primaryKey(),payload:text('payload').notNull(),revision:integer('revision').notNull().default(0),controller:text('controller').notNull(),lease:integer('lease').notNull(),updated:integer('updated').notNull()});
export const presence=sqliteTable('presence',{id:text('id').primaryKey(),room:text('room').notNull(),payload:text('payload').notNull(),updated:integer('updated').notNull()},t=>[index('presence_room_updated').on(t.room,t.updated)]);
export const chat=sqliteTable('chat',{id:text('id').primaryKey(),room:text('room').notNull(),peer:text('peer').notNull(),name:text('name').notNull(),message:text('message').notNull(),created:integer('created').notNull()},t=>[index('chat_room_created').on(t.room,t.created)]);

export const checkpoints=sqliteTable('checkpoints',{id:text('id').primaryKey(),room:text('room').notNull(),slot:integer('slot').notNull(),payload:text('payload').notNull(),created:integer('created').notNull()},t=>[index('checkpoints_room').on(t.room)]);
