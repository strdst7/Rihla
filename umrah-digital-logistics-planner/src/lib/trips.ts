import { db } from "@/db";
import { bookings, riteProgress, tasks, trips, type Trip } from "@/db/schema";
import { and, asc, eq, sql } from "drizzle-orm";
import { addDays, todayISO } from "@/lib/dates";
import { buildSetupTasks, tripDates, type TripProfile } from "@/lib/planner";

const VALID_CITIES = new Set(["jeddah", "madinah", "makkah"]);
const VALID_GROUPS = new Set(["solo", "couple", "family", "group", "elderly"]);

const clampInt = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(Number.isFinite(value) ? value : min)));

const isISO = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function toProfile(trip: Trip): TripProfile {
  return {
    name: trip.name,
    groupType: trip.groupType,
    groupSize: trip.groupSize,
    arrivalCity: trip.arrivalCity,
    departureCity: trip.departureCity,
    startDate: trip.startDate,
    endDate: trip.endDate,
    nightsMakkah: trip.nightsMakkah,
    nightsMadinah: trip.nightsMadinah,
    makkahArea: trip.makkahArea,
    madinahArea: trip.madinahArea,
    priorities: trip.priorities ?? [],
    notes: trip.notes,
  };
}

export type TripFormValues = Omit<TripProfile, "endDate"> & { endDate?: string };

export function normalizeTripForm(formData: FormData): TripFormValues {
  const startRaw = String(formData.get("startDate") ?? "");
  const startDate = isISO(startRaw) ? startRaw : addDays(todayISO(), 30);
  const arrivalRaw = String(formData.get("arrivalCity") ?? "jeddah");
  const departureRaw = String(formData.get("departureCity") ?? "jeddah");
  const groupRaw = String(formData.get("groupType") ?? "family");
  let nightsMakkah = clampInt(Number(formData.get("nightsMakkah") ?? 4), 0, 20);
  let nightsMadinah = clampInt(Number(formData.get("nightsMadinah") ?? 3), 0, 20);
  if (nightsMakkah + nightsMadinah === 0) nightsMakkah = 2;
  const priorities = formData.getAll("priorities").map(String).filter(Boolean).slice(0, 8);

  return {
    name: String(formData.get("name") ?? "").trim().slice(0, 120) || "My Umrah journey",
    groupType: VALID_GROUPS.has(groupRaw) ? groupRaw : "family",
    groupSize: clampInt(Number(formData.get("groupSize") ?? 1), 1, 40),
    arrivalCity: VALID_CITIES.has(arrivalRaw) ? arrivalRaw : "jeddah",
    departureCity: VALID_CITIES.has(departureRaw) ? departureRaw : "jeddah",
    startDate,
    nightsMakkah,
    nightsMadinah,
    makkahArea: String(formData.get("makkahArea") ?? "").trim().slice(0, 120),
    madinahArea: String(formData.get("madinahArea") ?? "").trim().slice(0, 120),
    priorities,
    notes: String(formData.get("notes") ?? "").trim().slice(0, 600),
  };
}

export async function insertTrip(values: TripFormValues): Promise<Trip> {
  const endDate = addDays(values.startDate, values.nightsMakkah + values.nightsMadinah);
  const [trip] = await db
    .insert(trips)
    .values({
      name: values.name,
      groupType: values.groupType,
      groupSize: values.groupSize,
      arrivalCity: values.arrivalCity,
      departureCity: values.departureCity,
      startDate: values.startDate,
      endDate,
      nightsMakkah: values.nightsMakkah,
      nightsMadinah: values.nightsMadinah,
      makkahArea: values.makkahArea,
      madinahArea: values.madinahArea,
      priorities: values.priorities,
      notes: values.notes,
    })
    .returning();

  const templates = buildSetupTasks(toProfile(trip));
  if (templates.length > 0) {
    await db.insert(tasks).values(
      templates.map((template, index) => ({
        tripId: trip.id,
        phase: template.phase,
        appKey: template.appKey,
        title: template.title,
        detail: template.detail,
        dueLabel: template.dueLabel,
        sortOrder: index,
      })),
    );
  }
  return trip;
}

export async function getTrip(id: number): Promise<Trip | null> {
  if (!Number.isFinite(id)) return null;
  const rows = await db.select().from(trips).where(eq(trips.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function listTrips(): Promise<Trip[]> {
  return db.select().from(trips).orderBy(asc(trips.startDate)).limit(12);
}

export async function getTripTasks(tripId: number) {
  return db.select().from(tasks).where(eq(tasks.tripId, tripId)).orderBy(asc(tasks.sortOrder), asc(tasks.id));
}

export async function getTripBookings(tripId: number) {
  return db.select().from(bookings).where(eq(bookings.tripId, tripId)).orderBy(asc(bookings.id));
}

export async function getRiteProgress(tripId: number) {
  return db.select().from(riteProgress).where(eq(riteProgress.tripId, tripId));
}

/** Seed one rich demo trip so the planner is immediately explorable. */
export async function ensureDemoTrip(): Promise<void> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(trips);
  if (Number(count) > 0) return;

  const startDate = addDays(todayISO(), 34);
  const trip = await insertTrip({
    name: "Family Umrah · Makkah & Madinah",
    groupType: "family",
    groupSize: 5,
    arrivalCity: "jeddah",
    departureCity: "jeddah",
    startDate,
    nightsMakkah: 5,
    nightsMadinah: 4,
    makkahArea: "Jabal Omar (8 min walk to Haram)",
    madinahArea: "Central Markaziyah (300 m to Nabawi)",
    priorities: [
      "Raudhah permit timing",
      "HHR train booking window",
      "Elderly-friendly pace",
      "Ziarah & dining",
    ],
    notes:
      "Two elderly parents, three adults. Prefer mid-morning trains, minimal walking after Asr, and dinner delivered to the hotel most nights.",
  });

  const dates = tripDates(toProfile(trip));
  await db.insert(bookings).values([
    {
      tripId: trip.id,
      kind: "hhr",
      provider: "HHR Train",
      title: `${dates.transferDate ? "Makkah → Madinah (Haramain)" : "Airport transfer"}`,
      reference: "HHR-8824-QR",
      whenText: dates.transferDate ? `${dates.transferDate} · 11:00` : "Arrival day",
      fromPlace: "Makkah (Rusaifah) Station",
      toPlace: "Madinah Al Haramain Station",
      status: "booked",
      notes: "5 Economy seats, carriage 3. Passports needed at the gate.",
    },
    {
      tripId: trip.id,
      kind: "raudhah",
      provider: "Nusuk",
      title: "Raudhah permit — family slot",
      reference: "NSK-RWD-4471",
      whenText: dates.madinahStart ? `${addDays(dates.madinahStart, 1)} · 04:30` : "Madinah",
      fromPlace: "Masjid an-Nabawi · Gate 37",
      toPlace: "Raudhah",
      status: "confirmed",
      notes: "Arrive 20 minutes early with passport for all 5 pilgrims.",
    },
    {
      tripId: trip.id,
      kind: "ride",
      provider: "Careem",
      title: "Jeddah JED → Makkah hotel (XL)",
      reference: "",
      whenText: "Arrival day · after baggage claim",
      fromPlace: "Jeddah Airport T1",
      toPlace: "Jabal Omar",
      status: "planned",
      notes: "Fixed airport fare, 5 passengers + 5 bags.",
    },
  ]);
  await db.insert(riteProgress).values([
    { tripId: trip.id, stepKey: "learn", done: true },
    { tripId: trip.id, stepKey: "miqat", done: true },
  ]);
}

export async function deleteTripById(id: number) {
  await db.delete(trips).where(eq(trips.id, id));
}

export async function toggleTaskDone(taskId: number) {
  await db
    .update(tasks)
    .set({ done: sql`not ${tasks.done}` })
    .where(eq(tasks.id, taskId));
}

export async function setRiteDone(tripId: number, stepKey: string, done: boolean) {
  const existing = await db
    .select()
    .from(riteProgress)
    .where(and(eq(riteProgress.tripId, tripId), eq(riteProgress.stepKey, stepKey)))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(riteProgress).values({ tripId, stepKey, done });
    return;
  }
  await db
    .update(riteProgress)
    .set({ done, updatedAt: new Date() })
    .where(eq(riteProgress.id, existing[0].id));
}
