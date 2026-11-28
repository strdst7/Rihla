"use server";

import { randomBytes } from "crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  activities,
  checklistItems,
  dailyPlans,
  journeys,
  permitChecks,
  permits,
  quranLogs,
  railBookings,
  tasbihCounts,
  users,
} from "@/db/schema";
import { loadCompanion } from "./companion";
import { answerQuestion } from "./concierge";
import { checklistTemplate, permitTemplate, tasbihPhrases } from "./content";
import { findPlace } from "./places";
import { buildPlan, demoInput, validateJourney, type JourneyInput } from "./planner";
import { clearSession, getUser, writeSession } from "./session";
import { addMinutes, riyadhToday } from "./time";

function clean(value: string, max = 160): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function parseRiyadhInput(value: string): Date {
  if (!value) return new Date(Number.NaN);
  if (value.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(value)) return new Date(value);
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return new Date(`${withSeconds}+03:00`);
}

async function owned() {
  const user = await getUser();
  if (!user) return null;
  const journey = await db.query.journeys.findFirst({
    where: eq(journeys.userId, user.id),
    orderBy: (table, { desc }) => desc(table.createdAt),
  });
  if (!journey) return null;
  return { user, journey };
}

async function writeJourney(userId: string, input: JourneyInput) {
  const bundle = buildPlan(input);
  const makkah = findPlace(input.makkahHotelId);
  const madinah = findPlace(input.madinahHotelId);
  await db.delete(journeys).where(eq(journeys.userId, userId));
  const [journey] = await db
    .insert(journeys)
    .values({
      userId,
      startDate: input.startDate,
      endDate: input.endDate,
      makkahNights: input.makkahNights,
      madinahNights: input.madinahNights,
      makkahHotelId: input.makkahNights > 0 ? input.makkahHotelId : null,
      madinahHotelId: input.madinahNights > 0 ? input.madinahHotelId : null,
      makkahHotel: input.makkahNights > 0 ? makkah?.name ?? null : null,
      madinahHotel: input.madinahNights > 0 ? madinah?.name ?? null : null,
    })
    .returning();

  if (bundle.activities.length > 0) {
    await db.insert(activities).values(
      bundle.activities.map((item) => ({
        journeyId: journey.id,
        title: item.title,
        titleMs: item.titleMs,
        type: item.type,
        dateTime: item.dateTime,
        location: item.location,
        detail: item.detail,
        detailMs: item.detailMs,
        appKey: item.appKey,
        sortOrder: item.sortOrder,
      })),
    );
  }

  await db.insert(checklistItems).values(
    checklistTemplate.map((item, index) => ({
      journeyId: journey.id,
      stage: item.stage,
      itemKey: item.key,
      label: item.label,
      labelMs: item.labelMs,
      hint: item.hint,
      hintMs: item.hintMs,
      sortOrder: index,
    })),
  );

  if (bundle.plans.length > 0) {
    await db.insert(dailyPlans).values(
      bundle.plans.map((item) => ({
        journeyId: journey.id,
        planDate: item.planDate,
        title: item.title,
        titleMs: item.titleMs,
        category: item.category,
        timeLabel: item.timeLabel,
        sortOrder: item.sortOrder,
      })),
    );
  }

  if (bundle.permit) {
    const [permit] = await db
      .insert(permits)
      .values({
        journeyId: journey.id,
        status: bundle.permit.status,
        slotAt: bundle.permit.slotAt,
        leaveBy: bundle.permit.leaveBy,
        gateNote: bundle.permit.gateNote,
        suggestedRide: bundle.permit.suggestedRide,
        notes: bundle.permit.notes,
      })
      .returning();
    await db.insert(permitChecks).values(
      permitTemplate.map((item, index) => ({
        permitId: permit.id,
        itemKey: item.key,
        label: item.label,
        labelMs: item.labelMs,
        sortOrder: index,
      })),
    );
  }

  if (bundle.rail) {
    await db.insert(railBookings).values({
      journeyId: journey.id,
      fromCity: bundle.rail.fromCity,
      toCity: bundle.rail.toCity,
      departAt: bundle.rail.departAt,
      arriveAt: bundle.rail.arriveAt,
      checkInAt: bundle.rail.checkInAt,
      pnr: bundle.rail.pnr,
      coach: bundle.rail.coach,
      seat: bundle.rail.seat,
      status: bundle.rail.status,
    });
  }
}

function userPatch(input: JourneyInput, token: string, demo: boolean) {
  return {
    name: clean(input.name, 80),
    groupType: input.groupType,
    groupSize: input.groupSize,
    arrivalCity: input.arrivalCity,
    departureCity: input.departureCity,
    language: input.language,
    largeText: input.largeText || input.groupType === "elderly",
    walkingTolerance: input.walkingTolerance,
    luggageCount: input.luggageCount,
    sessionToken: token,
    isDemo: demo,
  };
}

export async function createJourney(input: JourneyInput) {
  const error = validateJourney(input);
  if (error) return { error };
  const token = randomBytes(32).toString("hex");
  const [user] = await db.insert(users).values(userPatch(input, token, false)).returning();
  await writeJourney(user.id, input);
  await writeSession(token);
  redirect("/dashboard");
}

export async function createDemo() {
  const input = demoInput(riyadhToday());
  const existing = await db.query.users.findFirst({ where: eq(users.isDemo, true) });
  if (existing) {
    await db
      .update(users)
      .set({
        name: input.name,
        groupType: input.groupType,
        groupSize: input.groupSize,
        arrivalCity: input.arrivalCity,
        departureCity: input.departureCity,
        language: input.language,
        largeText: false,
        walkingTolerance: input.walkingTolerance,
        luggageCount: input.luggageCount,
        isDemo: true,
      })
      .where(eq(users.id, existing.id));
    await writeJourney(existing.id, input);
    await writeSession(existing.sessionToken);
  } else {
    const token = randomBytes(32).toString("hex");
    const [user] = await db.insert(users).values(userPatch(input, token, true)).returning();
    await writeJourney(user.id, input);
    await writeSession(token);
  }
  redirect("/dashboard");
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function setLanguage(language: "en" | "ms") {
  const user = await getUser();
  if (!user) return;
  await db.update(users).set({ language }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
}

export async function setLargeText(largeText: boolean) {
  const user = await getUser();
  if (!user) return;
  await db.update(users).set({ largeText }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
}

export async function updateProfile(input: {
  name: string;
  groupType: JourneyInput["groupType"];
  groupSize: number;
  walkingTolerance: JourneyInput["walkingTolerance"];
  luggageCount: number;
  language: "en" | "ms";
  largeText: boolean;
  makkahHotelId: string;
  madinahHotelId: string;
}) {
  const ownedRow = await owned();
  if (!ownedRow) return { error: "missing" };
  const name = clean(input.name, 80);
  if (!name) return { error: "name" };
  const makkah = findPlace(input.makkahHotelId);
  const madinah = findPlace(input.madinahHotelId);
  await db
    .update(users)
    .set({
      name,
      groupType: input.groupType,
      groupSize: Math.min(30, Math.max(1, input.groupSize)),
      walkingTolerance: input.walkingTolerance,
      luggageCount: Math.min(20, Math.max(0, input.luggageCount)),
      language: input.language,
      largeText: input.largeText,
      isDemo: false,
    })
    .where(eq(users.id, ownedRow.user.id));
  await db
    .update(journeys)
    .set({
      makkahHotelId: input.makkahHotelId || null,
      madinahHotelId: input.madinahHotelId || null,
      makkahHotel: makkah?.name ?? ownedRow.journey.makkahHotel,
      madinahHotel: madinah?.name ?? ownedRow.journey.madinahHotel,
    })
    .where(eq(journeys.id, ownedRow.journey.id));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setTracker(stage: "tawaf" | "sai", count: number) {
  const ownedRow = await owned();
  if (!ownedRow) return;
  const rows = await db
    .select()
    .from(checklistItems)
    .where(and(eq(checklistItems.journeyId, ownedRow.journey.id), eq(checklistItems.stage, stage)));
  const prefix = stage === "tawaf" ? "tawaf-" : "sai-";
  const safe = Math.min(7, Math.max(0, Math.round(count)));
  await Promise.all(
    rows
      .filter((row) => row.itemKey.startsWith(prefix))
      .map((row) => {
        const n = Number(row.itemKey.split("-")[1]);
        return db.update(checklistItems).set({ completed: n <= safe }).where(eq(checklistItems.id, row.id));
      }),
  );
  revalidatePath("/guide");
  revalidatePath("/dashboard");
}

export async function toggleChecklist(id: string, completed: boolean) {
  const ownedRow = await owned();
  if (!ownedRow) return;
  await db
    .update(checklistItems)
    .set({ completed })
    .where(and(eq(checklistItems.id, id), eq(checklistItems.journeyId, ownedRow.journey.id)));
  revalidatePath("/guide");
  revalidatePath("/dashboard");
}

export async function toggleActivity(id: string, completed: boolean) {
  const ownedRow = await owned();
  if (!ownedRow) return;
  await db
    .update(activities)
    .set({ completed })
    .where(and(eq(activities.id, id), eq(activities.journeyId, ownedRow.journey.id)));
  revalidatePath("/journey");
  revalidatePath("/dashboard");
}

export async function togglePlan(id: string, completed: boolean) {
  const ownedRow = await owned();
  if (!ownedRow) return;
  await db
    .update(dailyPlans)
    .set({ completed })
    .where(and(eq(dailyPlans.id, id), eq(dailyPlans.journeyId, ownedRow.journey.id)));
  revalidatePath("/plan");
  revalidatePath("/dashboard");
}

export async function addPlanItem(input: { planDate: string; title: string; timeLabel: string }) {
  const ownedRow = await owned();
  if (!ownedRow) return { error: "missing" };
  const title = clean(input.title, 120);
  if (!title) return { error: "title" };
  if (input.planDate < ownedRow.journey.startDate || input.planDate > ownedRow.journey.endDate) return { error: "date" };
  await db.insert(dailyPlans).values({
    journeyId: ownedRow.journey.id,
    planDate: input.planDate,
    title,
    titleMs: title,
    category: "logistics",
    timeLabel: clean(input.timeLabel || "Today", 40),
    sortOrder: 50,
  });
  revalidatePath("/plan");
  return { ok: true };
}

export async function togglePermitCheck(id: string, completed: boolean) {
  const ownedRow = await owned();
  if (!ownedRow) return;
  const permit = await db.query.permits.findFirst({ where: eq(permits.journeyId, ownedRow.journey.id) });
  if (!permit) return;
  await db
    .update(permitChecks)
    .set({ completed })
    .where(and(eq(permitChecks.id, id), eq(permitChecks.permitId, permit.id)));
  revalidatePath("/raudhah");
}

export async function savePermit(input: { slotAt: string; status: string; notes: string; suggestedRide: string }) {
  const ownedRow = await owned();
  if (!ownedRow) return { error: "missing" };
  const slot = parseRiyadhInput(input.slotAt);
  if (Number.isNaN(slot.getTime())) return { error: "time" };
  const extra = ownedRow.user.groupType === "elderly" || ownedRow.user.walkingTolerance === "low" ? 70 : ownedRow.user.groupType === "family" ? 60 : 45;
  const leaveBy = addMinutes(slot, -extra);
  const status = ["planned", "approved", "used", "missed"].includes(input.status) ? input.status : "planned";
  const ride = clean(input.suggestedRide || "Bolt", 40);
  const existing = await db.query.permits.findFirst({ where: eq(permits.journeyId, ownedRow.journey.id) });
  if (existing) {
    await db
      .update(permits)
      .set({ slotAt: slot, leaveBy, status, suggestedRide: ride, notes: clean(input.notes, 400) })
      .where(eq(permits.id, existing.id));
  } else {
    const [permit] = await db
      .insert(permits)
      .values({
        journeyId: ownedRow.journey.id,
        slotAt: slot,
        leaveBy,
        status,
        suggestedRide: ride,
        gateNote: "Follow the gate printed on your Nusuk permit. Men and women use different gates and hours.",
        notes: clean(input.notes, 400),
      })
      .returning();
    await db.insert(permitChecks).values(
      permitTemplate.map((item, index) => ({
        permitId: permit.id,
        itemKey: item.key,
        label: item.label,
        labelMs: item.labelMs,
        sortOrder: index,
      })),
    );
  }
  revalidatePath("/raudhah");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function saveRail(input: {
  fromCity: string;
  toCity: string;
  departAt: string;
  pnr: string;
  coach: string;
  seat: string;
  status: string;
}) {
  const ownedRow = await owned();
  if (!ownedRow) return { error: "missing" };
  const depart = parseRiyadhInput(input.departAt);
  if (Number.isNaN(depart.getTime())) return { error: "time" };
  const fromCity = input.fromCity === "makkah" ? "makkah" : input.fromCity === "jeddah" ? "jeddah" : "madinah";
  const toCity = input.toCity === "makkah" ? "makkah" : input.toCity === "jeddah" ? "jeddah" : "madinah";
  const minutes = fromCity === toCity ? 40 : fromCity === "jeddah" || toCity === "jeddah" ? 70 : 140;
  const status = ["planned", "confirmed", "used"].includes(input.status) ? input.status : "planned";
  const values = {
    fromCity,
    toCity,
    departAt: depart,
    arriveAt: addMinutes(depart, minutes),
    checkInAt: addMinutes(depart, -40),
    pnr: clean(input.pnr, 24) || null,
    coach: clean(input.coach, 12) || null,
    seat: clean(input.seat, 24) || null,
    status,
  };
  const existing = await db.query.railBookings.findFirst({ where: eq(railBookings.journeyId, ownedRow.journey.id) });
  if (existing) {
    await db.update(railBookings).set(values).where(eq(railBookings.id, existing.id));
  } else {
    await db.insert(railBookings).values({ journeyId: ownedRow.journey.id, ...values });
  }
  revalidatePath("/hhr");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function saveQuran(pagesRead: number, targetPages: number) {
  const user = await getUser();
  if (!user) return;
  const read = Math.min(120, Math.max(0, Math.round(pagesRead)));
  const target = Math.min(40, Math.max(1, Math.round(targetPages)));
  const logDate = riyadhToday();
  const existing = await db.query.quranLogs.findFirst({
    where: and(eq(quranLogs.userId, user.id), eq(quranLogs.logDate, logDate)),
  });
  if (existing) {
    await db.update(quranLogs).set({ pagesRead: read, targetPages: target }).where(eq(quranLogs.id, existing.id));
  } else {
    await db.insert(quranLogs).values({ userId: user.id, logDate, pagesRead: read, targetPages: target });
  }
  revalidatePath("/prayer");
  revalidatePath("/plan");
}

export async function saveTasbih(dhikr: string, count: number) {
  const user = await getUser();
  if (!user) return;
  const safeCount = Math.min(9999, Math.max(0, Math.round(count)));
  const existing = await db.query.tasbihCounts.findFirst({
    where: and(eq(tasbihCounts.userId, user.id), eq(tasbihCounts.dhikr, dhikr)),
  });
  if (existing) {
    await db.update(tasbihCounts).set({ count: safeCount, updatedAt: new Date() }).where(eq(tasbihCounts.id, existing.id));
  } else {
    const phrase = tasbihPhrases.find((item) => item.id === dhikr);
  await db.insert(tasbihCounts).values({
    userId: user.id,
    dhikr,
    count: safeCount,
    target: phrase?.target ?? 33,
  });
  }
}

export async function askConcierge(question: string) {
  const user = await getUser();
  if (!user) return { error: "missing" as const };
  const data = await loadCompanion(user.id);
  if (!data) return { error: "missing" as const };
  const answer = answerQuestion(clean(question, 400), {
    lang: data.user.language === "ms" ? "ms" : "en",
    groupType: data.user.groupType,
    walkingTolerance: data.user.walkingTolerance,
    groupSize: data.user.groupSize,
    luggageCount: data.user.luggageCount,
    makkahHotelId: data.journey.makkahHotelId,
    madinahHotelId: data.journey.madinahHotelId,
    phase: data.phase,
    permit: data.permit
      ? {
          slotAt: data.permit.slotAt,
          leaveBy: data.permit.leaveBy,
          suggestedRide: data.permit.suggestedRide,
          status: data.permit.status,
        }
      : null,
    rail: data.rail
      ? {
          fromCity: data.rail.fromCity,
          toCity: data.rail.toCity,
          departAt: data.rail.departAt,
          checkInAt: data.rail.checkInAt,
          pnr: data.rail.pnr,
        }
      : null,
  });
  return { answer };
}
