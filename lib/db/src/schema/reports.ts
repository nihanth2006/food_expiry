import { pgTable, text, serial, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reportTypeEnum = pgEnum("report_type", ["inventory", "expiry", "waste"]);
export const reportFormatEnum = pgEnum("report_format", ["json", "csv"]);
export const reportStatusEnum = pgEnum("report_status", ["pending", "completed", "failed"]);

export const reportsTable = pgTable("reports", {
  id: serial("id").primaryKey(),
  type: reportTypeEnum("type").notNull(),
  format: reportFormatEnum("format").notNull(),
  status: reportStatusEnum("status").notNull().default("pending"),
  downloadUrl: text("download_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertReportSchema = createInsertSchema(reportsTable).omit({ id: true, createdAt: true });
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reportsTable.$inferSelect;
