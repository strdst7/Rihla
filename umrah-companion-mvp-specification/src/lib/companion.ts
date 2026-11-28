import { and, asc, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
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
import { tasbihPhrases } from "./content";
import { findPlace, type Place } from "./places";
import { nextPrayer, prayerTimesFor, qiblaBearing } from "./prayer";
import { pageTargetFor, type JourneyInput } from "./planner";
import { getUser } from "./session";
import { atRiyadh, riyadhParts, riyadhToday } from "./time";

export type Companion = NonNullable<Awaited<ReturnType<typeof loadCompanion>>>;

function ymdInRiyadh(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function listDates(start: string, end: string): string[] {
  const dates: string[] = [];
  let cursor = start;
  while (cursor <= end && dates.length < 48) {
    dates.push(cursor);
    cursor = shiftYmd(cursor, 1);
  }
  return dates;
}

function shiftYmd(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function cityOnDate(
  input: Pick<JourneyInput, "arrivalCity" | "makkahNights" | "madinahNights" | "startDate" | "endDate">,
  ymd: string,
): "makkah" | "madinah" | "transit" {
  const dates = listDates(input.startDate, input.endDate);
  const index = dates.indexOf(ymd);
  if (index < 0) return input.arrivalCity;
  const cityForNight = (nightIndex: number) => {
    if (input.arrivalCity === "madinah") return nightIndex < input.madinahNights ? "madinah" : "makkah";
    return nightIndex < input.makkahNights ? "makkah" : "madinah";
  };
  if (index === 0) return input.arrivalCity;
  if (index === dates.length - 1) return cityForNight(index - 1);
  const wake = cityForNight(index - 1);
  const sleep = cityForNight(index);
  if (wake !== sleep) return "transit";
  return wake;
}

export function stayCity(
  input: Pick<JourneyInput, "arrivalCity" | "makkahNights" | "madinahNights" | "startDate" | "endDate">,
  ymd: string,
): "makkah" | "madinah" {
  const marked = cityOnDate(input, ymd);
  if (marked !== "transit") return marked;
  const dates = listDates(input.startDate, input.endDate);
  const index = dates.indexOf(ymd);
  if (input.arrivalCity === "madinah") return index < input.madinahNights ? "madinah" : "makkah";
  return index < input.makkahNights ? "makkah" : "madinah";
}

export async function requireCompanion() {
  const user = await getUser();
  if (!user) redirect("/");
  const data = await loadCompanion(user.id);
  if (!data) redirect("/onboarding");
  return data;
}

export const loadCompanion = cache(async (userId: string) => {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user) return null;
  const journey = await db.query.journeys.findFirst({
    where: eq(journeys.userId, userId),
    orderBy: desc(journeys.createdAt),
  });
  if (!journey) return null;

  const [activityRows, checks, planRows, permitRows, railRows, quranRow, tasbihRows] = await Promise.all([
    db.select().from(activities).where(eq(activities.journeyId, journey.id)).orderBy(asc(activities.sortOrder)),
    db.select().from(checklistItems).where(eq(checklistItems.journeyId, journey.id)).orderBy(asc(checklistItems.sortOrder)),
    db.select().from(dailyPlans).where(eq(dailyPlans.journeyId, journey.id)).orderBy(asc(dailyPlans.sortOrder)),
    db.select().from(permits).where(eq(permits.journeyId, journey.id)).orderBy(desc(permits.slotAt)),
    db.select().from(railBookings).where(eq(railBookings.journeyId, journey.id)).orderBy(asc(railBookings.departAt)),
    db.query.quranLogs.findFirst({
      where: and(eq(quranLogs.userId, userId), eq(quranLogs.logDate, riyadhToday())),
    }),
    db.select().from(tasbihCounts).where(eq(tasbihCounts.userId, userId)),
  ]);

  const permit = permitRows[0] ?? null;
  const permitCheckRows = permit
    ? await db.select().from(permitChecks).where(eq(permitChecks.permitId, permit.id)).orderBy(asc(permitChecks.sortOrder))
    : [];
  const rail = railRows[0] ?? null;
  const today = riyadhToday();
  const dates = listDates(journey.startDate, journey.endDate);
  const dayIndex = Math.max(0, dates.indexOf(today));
  const phase = cityOnDate(
    {
      arrivalCity: user.arrivalCity as "makkah" | "madinah",
      makkahNights: journey.makkahNights,
      madinahNights: journey.madinahNights,
      startDate: journey.startDate,
      endDate: journey.endDate,
    },
    dates.includes(today) ? today : journey.startDate,
  );
  const stay = stayCity(
    {
      arrivalCity: user.arrivalCity as "makkah" | "madinah",
      makkahNights: journey.makkahNights,
      madinahNights: journey.madinahNights,
      startDate: journey.startDate,
      endDate: journey.endDate,
    },
    dates.includes(today) ? today : journey.startDate,
  );
  const hour = riyadhParts().hour;
  const prayerCity =
    phase === "transit" ? (hour >= 13 ? stay : stay === "makkah" ? "madinah" : "makkah") : phase === "makkah" ? "makkah" : "madinah";
  const activeHotel: Place | undefined =
    prayerCity === "makkah" ? findPlace(journey.makkahHotelId) : findPlace(journey.madinahHotelId);
  const qiblaFrom = activeHotel ?? (prayerCity === "makkah" ? findPlace("haram") : findPlace("nabawi"));
  const bearing = qiblaFrom ? qiblaBearing(qiblaFrom.lat, qiblaFrom.lng) : Number.NaN;

  return {
    user: {
      id: user.id,
      name: user.name,
      groupType: user.groupType,
      groupSize: user.groupSize,
      arrivalCity: user.arrivalCity,
      departureCity: user.departureCity,
      language: user.language === "ms" ? "ms" : "en",
      largeText: user.largeText,
      walkingTolerance: user.walkingTolerance,
      luggageCount: user.luggageCount,
      isDemo: user.isDemo,
    },
    journey: {
      id: journey.id,
      startDate: journey.startDate,
      endDate: journey.endDate,
      makkahNights: journey.makkahNights,
      madinahNights: journey.madinahNights,
      makkahHotelId: journey.makkahHotelId,
      madinahHotelId: journey.madinahHotelId,
      makkahHotel: journey.makkahHotel,
      madinahHotel: journey.madinahHotel,
    },
    today,
    dates,
    dayIndex: dates.includes(today) ? dayIndex : 0,
    dayCount: dates.length,
    phase,
    prayerCity,
    prayers: prayerTimesFor(prayerCity, dates.includes(today) ? today : riyadhToday()),
    nextPrayer: nextPrayer(prayerCity),
    activities: activityRows.map((row) => ({
      id: row.id,
      title: row.title,
      titleMs: row.titleMs,
      type: row.type,
      at: row.dateTime.toISOString(),
      day: ymdInRiyadh(row.dateTime),
      location: row.location,
      detail: row.detail,
      detailMs: row.detailMs,
      appKey: row.appKey,
      completed: row.completed,
    })),
    checklist: checks.map((row) => ({
      id: row.id,
      stage: row.stage,
      itemKey: row.itemKey,
      label: row.label,
      labelMs: row.labelMs,
      hint: row.hint,
      hintMs: row.hintMs,
      completed: row.completed,
    })),
    plans: planRows.map((row) => ({
      id: row.id,
      planDate: row.planDate,
      title: row.title,
      titleMs: row.titleMs,
      category: row.category,
      timeLabel: row.timeLabel,
      completed: row.completed,
    })),
    permit: permit
      ? {
          id: permit.id,
          status: permit.status,
          slotAt: permit.slotAt.toISOString(),
          leaveBy: permit.leaveBy.toISOString(),
          gateNote: permit.gateNote,
          suggestedRide: permit.suggestedRide,
          notes: permit.notes ?? "",
          checks: permitCheckRows.map((row) => ({
            id: row.id,
            itemKey: row.itemKey,
            label: row.label,
            labelMs: row.labelMs,
            completed: row.completed,
          })),
        }
      : null,
    rail: rail
      ? {
          id: rail.id,
          fromCity: rail.fromCity,
          toCity: rail.toCity,
          departAt: rail.departAt.toISOString(),
          arriveAt: rail.arriveAt.toISOString(),
          checkInAt: rail.checkInAt.toISOString(),
          pnr: rail.pnr ?? "",
          coach: rail.coach ?? "",
          seat: rail.seat ?? "",
          status: rail.status,
        }
      : null,
    quran: {
      pagesRead: quranRow?.pagesRead ?? 0,
      targetPages:
        quranRow?.targetPages ??
        pageTargetFor({
          groupType: user.groupType as JourneyInput["groupType"],
          walkingTolerance: user.walkingTolerance as JourneyInput["walkingTolerance"],
        }),
    },
    tasbih: tasbihPhrases.map((phrase) => {
      const saved = tasbihRows.find((row) => row.dhikr === phrase.id);
      return {
        id: phrase.id,
        arabic: phrase.arabic,
        label: phrase.label,
        labelMs: phrase.labelMs,
        count: saved?.count ?? 0,
        target: saved?.target ?? phrase.target,
      };
    }),
    qibla: Number.isFinite(bearing) ? bearing : null,
    qiblaPlace: qiblaFrom?.name ?? "the mosque",
    activeHotel: activeHotel
      ? { id: activeHotel.id, name: activeHotel.name, lat: activeHotel.lat, lng: activeHotel.lng, city: activeHotel.city }
      : null,
    generatedAt: atRiyadh(today, "12:00").toISOString(),
  };
});
