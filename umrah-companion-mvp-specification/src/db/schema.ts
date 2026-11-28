import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  groupType: text("group_type").notNull(),
  groupSize: integer("group_size").notNull().default(1),
  arrivalCity: text("arrival_city").notNull(),
  departureCity: text("departure_city").notNull(),
  language: text("language").notNull().default("en"),
  largeText: boolean("large_text").notNull().default(false),
  walkingTolerance: text("walking_tolerance").notNull().default("moderate"),
  luggageCount: integer("luggage_count").notNull().default(1),
  sessionToken: text("session_token").notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const journeys = pgTable("journeys", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  makkahNights: integer("makkah_nights").notNull(),
  madinahNights: integer("madinah_nights").notNull(),
  makkahHotelId: text("makkah_hotel_id"),
  madinahHotelId: text("madinah_hotel_id"),
  makkahHotel: text("makkah_hotel"),
  madinahHotel: text("madinah_hotel"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  journeyId: uuid("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleMs: text("title_ms").notNull(),
  type: text("type").notNull(),
  dateTime: timestamp("date_time", { withTimezone: true }).notNull(),
  location: text("location").notNull(),
  detail: text("detail").notNull(),
  detailMs: text("detail_ms").notNull(),
  appKey: text("app_key"),
  completed: boolean("completed").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const checklistItems = pgTable("checklist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  journeyId: uuid("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  stage: text("stage").notNull(),
  itemKey: text("item_key").notNull(),
  label: text("label").notNull(),
  labelMs: text("label_ms").notNull(),
  hint: text("hint").notNull(),
  hintMs: text("hint_ms").notNull(),
  completed: boolean("completed").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const dailyPlans = pgTable("daily_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  journeyId: uuid("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  planDate: date("plan_date").notNull(),
  title: text("title").notNull(),
  titleMs: text("title_ms").notNull(),
  category: text("category").notNull(),
  timeLabel: text("time_label").notNull(),
  completed: boolean("completed").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const permits = pgTable("permits", {
  id: uuid("id").primaryKey().defaultRandom(),
  journeyId: uuid("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("planned"),
  slotAt: timestamp("slot_at", { withTimezone: true }).notNull(),
  leaveBy: timestamp("leave_by", { withTimezone: true }).notNull(),
  gateNote: text("gate_note").notNull(),
  suggestedRide: text("suggested_ride").notNull(),
  notes: text("notes"),
});

export const permitChecks = pgTable("permit_checks", {
  id: uuid("id").primaryKey().defaultRandom(),
  permitId: uuid("permit_id")
    .notNull()
    .references(() => permits.id, { onDelete: "cascade" }),
  itemKey: text("item_key").notNull(),
  label: text("label").notNull(),
  labelMs: text("label_ms").notNull(),
  completed: boolean("completed").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const railBookings = pgTable("rail_bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  journeyId: uuid("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  fromCity: text("from_city").notNull(),
  toCity: text("to_city").notNull(),
  departAt: timestamp("depart_at", { withTimezone: true }).notNull(),
  arriveAt: timestamp("arrive_at", { withTimezone: true }).notNull(),
  checkInAt: timestamp("check_in_at", { withTimezone: true }).notNull(),
  pnr: text("pnr"),
  coach: text("coach"),
  seat: text("seat"),
  status: text("status").notNull().default("planned"),
});

export const quranLogs = pgTable(
  "quran_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    logDate: date("log_date").notNull(),
    targetPages: integer("target_pages").notNull().default(8),
    pagesRead: integer("pages_read").notNull().default(0),
  },
  (table) => [uniqueIndex("quran_logs_user_date").on(table.userId, table.logDate)],
);

export const tasbihCounts = pgTable(
  "tasbih_counts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dhikr: text("dhikr").notNull(),
    count: integer("count").notNull().default(0),
    target: integer("target").notNull().default(33),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("tasbih_user_dhikr").on(table.userId, table.dhikr)],
);

export const usersRelations = relations(users, ({ many }) => ({
  journeys: many(journeys),
  quranLogs: many(quranLogs),
  tasbihCounts: many(tasbihCounts),
}));

export const journeysRelations = relations(journeys, ({ one, many }) => ({
  user: one(users, { fields: [journeys.userId], references: [users.id] }),
  activities: many(activities),
  checklist: many(checklistItems),
  plans: many(dailyPlans),
  permits: many(permits),
  rails: many(railBookings),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  journey: one(journeys, { fields: [activities.journeyId], references: [journeys.id] }),
}));

export const checklistItemsRelations = relations(checklistItems, ({ one }) => ({
  journey: one(journeys, { fields: [checklistItems.journeyId], references: [journeys.id] }),
}));

export const dailyPlansRelations = relations(dailyPlans, ({ one }) => ({
  journey: one(journeys, { fields: [dailyPlans.journeyId], references: [journeys.id] }),
}));

export const permitsRelations = relations(permits, ({ one, many }) => ({
  journey: one(journeys, { fields: [permits.journeyId], references: [journeys.id] }),
  checks: many(permitChecks),
}));

export const permitChecksRelations = relations(permitChecks, ({ one }) => ({
  permit: one(permits, { fields: [permitChecks.permitId], references: [permits.id] }),
}));

export const railBookingsRelations = relations(railBookings, ({ one }) => ({
  journey: one(journeys, { fields: [railBookings.journeyId], references: [journeys.id] }),
}));

export const quranLogsRelations = relations(quranLogs, ({ one }) => ({
  user: one(users, { fields: [quranLogs.userId], references: [users.id] }),
}));

export const tasbihCountsRelations = relations(tasbihCounts, ({ one }) => ({
  user: one(users, { fields: [tasbihCounts.userId], references: [users.id] }),
}));
