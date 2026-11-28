import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * A trip is the root of the planner. Everything else (checklist tasks, rites
 * progress, saved transport legs / permits) hangs off a trip.
 */
export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  groupType: text("group_type").notNull().default("family"),
  groupSize: integer("group_size").notNull().default(1),
  arrivalCity: text("arrival_city").notNull().default("jeddah"),
  departureCity: text("departure_city").notNull().default("jeddah"),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  nightsMakkah: integer("nights_makkah").notNull().default(0),
  nightsMadinah: integer("nights_madinah").notNull().default(0),
  makkahArea: text("makkah_area").notNull().default(""),
  madinahArea: text("madinah_area").notNull().default(""),
  priorities: jsonb("priorities")
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Setup checklist items, generated from the trip profile so the list adapts to
 * arrival city, stay order, group type and travel dates.
 */
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id")
    .notNull()
    .references(() => trips.id, { onDelete: "cascade" }),
  phase: text("phase").notNull(),
  appKey: text("app_key").notNull().default("ikhlas"),
  title: text("title").notNull(),
  detail: text("detail").notNull().default(""),
  dueLabel: text("due_label").notNull().default(""),
  done: boolean("done").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Tick-through progress for the step-by-step Umrah guide. */
export const riteProgress = pgTable(
  "rite_progress",
  {
    id: serial("id").primaryKey(),
    tripId: integer("trip_id")
      .notNull()
      .references(() => trips.id, { onDelete: "cascade" }),
    stepKey: text("step_key").notNull(),
    done: boolean("done").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("rite_progress_trip_step_idx").on(table.tripId, table.stepKey)],
);

/** Saved tickets, permits, bus passes and planned ride-hailing legs. */
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id")
    .notNull()
    .references(() => trips.id, { onDelete: "cascade" }),
  kind: text("kind").notNull().default("ride"),
  provider: text("provider").notNull().default(""),
  title: text("title").notNull(),
  reference: text("reference").notNull().default(""),
  whenText: text("when_text").notNull().default(""),
  fromPlace: text("from_place").notNull().default(""),
  toPlace: text("to_place").notNull().default(""),
  status: text("status").notNull().default("planned"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Trip = typeof trips.$inferSelect;
export type TripTask = typeof tasks.$inferSelect;
export type RiteProgress = typeof riteProgress.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type NewTrip = typeof trips.$inferInsert;
