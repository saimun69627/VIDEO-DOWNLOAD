import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const videoDownloads = pgTable("video_downloads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  title: text("title"),
  platform: text("platform").notNull(),
  format: text("format").notNull(),
  quality: text("quality").notNull(),
  duration: text("duration"),
  size: text("size"),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  progress: integer("progress").default(0),
  downloadUrl: text("download_url"),
  thumbnailUrl: text("thumbnail_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertVideoDownloadSchema = createInsertSchema(videoDownloads).pick({
  url: true,
  platform: true,
  format: true,
  quality: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type VideoDownload = typeof videoDownloads.$inferSelect;
export type InsertVideoDownload = z.infer<typeof insertVideoDownloadSchema>;
