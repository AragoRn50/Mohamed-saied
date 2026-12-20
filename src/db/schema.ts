import { pgTable, integer, jsonb } from "drizzle-orm/pg-core";
export const preview = pgTable("preview", {
  id: integer().primaryKey(),
  version: integer().notNull(),
  data: jsonb().notNull(),
});
