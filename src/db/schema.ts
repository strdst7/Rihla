import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";
import type { CompanionState } from "@/lib/model";

export const workspaces = pgTable("pilgrim_workspaces", {
  id: uuid("id").primaryKey(),
  accountId: uuid("account_id").unique(),
  data: jsonb("data").$type<CompanionState>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
