import { z } from "zod";
import { dateKey, shiftDate } from "./dates";
import { prayerDay } from "./prayers";
export {
  dateKey,
  shiftDate,
  prettyDate,
  prettyTime,
  relativeDate,
} from "./dates";

export const citySchema = z.enum(["Madinah", "Makkah"]);
const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    (v) => !Number.isNaN(new Date(`${v}T12:00:00Z`).getTime()),
    "Choose a valid date",
  );
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const activitySchema = z.object({
  id: z.string().max(80),
  title: z.string().trim().min(1).max(100),
  location: z.string().max(150),
  date: dateOnly,
  time: clock,
  type: z.enum(["worship", "visit", "transport", "personal"]),
  done: z.boolean(),
});
export const stateSchema = z.object({
  profile: z.object({
    name: z.string().trim().min(1).max(60),
    group: z.enum(["Solo", "Family", "Elderly", "Group"]),
    city: citySchema,
    largeText: z.boolean(),
  }),
  journey: z
    .object({
      start: dateOnly,
      end: dateOnly,
      arrival: citySchema,
      departure: citySchema,
      hotel: z.string().trim().min(1).max(100),
      people: z.number().int().min(1).max(40),
    })
    .refine((v) => v.end >= v.start, "End date must be after arrival"),
  guide: z.object({
    preparation: z.array(z.boolean()).length(4),
    tawaf: z.number().int().min(0).max(7),
    sai: z.number().int().min(0).max(7),
    tahallul: z.boolean(),
  }),
  permit: z.object({
    status: z.enum(["Confirmed", "Pending", "Not booked"]),
    date: dateOnly,
    time: clock,
    leaveMinutes: z.number().int().min(10).max(180),
    prepared: z.array(z.boolean()).length(4),
    reminder: z.boolean(),
  }),
  train: z
    .object({
      from: citySchema,
      to: citySchema,
      date: dateOnly,
      time: clock,
      reference: z.string().max(30),
      seat: z.string().max(20),
    })
    .refine((v) => v.from !== v.to, "Choose two different stations"),
  devotion: z.object({
    tasbih: z.number().int().min(0).max(999999),
    goal: z.number().int().min(1).max(100),
    pages: z.number().int().min(0).max(604),
    day: dateOnly,
    surah: z.number().int().min(1).max(114),
  }),
  activities: z.array(activitySchema).max(400),
  savedRoute: z
    .object({
      from: z.string().max(100),
      to: z.string().max(100),
      people: z.number().int().min(1).max(40),
      bags: z.number().int().min(0).max(40),
      reducedWalking: z.boolean(),
    })
    .nullable(),
});
export type CompanionState = z.infer<typeof stateSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type City = z.infer<typeof citySchema>;
export type View =
  | "dashboard"
  | "journey"
  | "guide"
  | "prayer"
  | "raudhah"
  | "mobility"
  | "plan";
export function tripDays(s: CompanionState, today: string) {
  const total =
    Math.round(
      (Date.parse(s.journey.end) - Date.parse(s.journey.start)) / 86400000,
    ) + 1;
  const raw =
    Math.floor((Date.parse(today) - Date.parse(s.journey.start)) / 86400000) +
    1;
  return {
    total,
    day: Math.max(1, Math.min(raw, total)),
    status:
      raw < 1
        ? "Upcoming journey"
        : raw > total
          ? "Journey complete"
          : "Journey in progress",
  };
}
export function createState(now = new Date()): CompanionState {
  const today = dateKey(now);
  const clockFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const fajr = clockFormat.format(
    new Date(prayerDay("Madinah", today)[0].time),
  );
  const localClock = clockFormat.format(now);
  return {
    profile: {
      name: "Ahmad Razak",
      group: "Family",
      city: "Madinah",
      largeText: false,
    },
    journey: {
      start: shiftDate(today, -2),
      end: shiftDate(today, 7),
      arrival: "Madinah",
      departure: "Makkah",
      hotel: "Taiba Madinah Hotel",
      people: 3,
    },
    guide: {
      preparation: [true, true, false, false],
      tawaf: 0,
      sai: 0,
      tahallul: false,
    },
    permit: {
      status: "Confirmed",
      date: today,
      time: "20:00",
      leaveMinutes: 60,
      prepared: [true, false, false, false],
      reminder: false,
    },
    train: {
      from: "Madinah",
      to: "Makkah",
      date: shiftDate(today, 1),
      time: "09:10",
      reference: "",
      seat: "",
    },
    devotion: { tasbih: 0, goal: 10, pages: 2, day: today, surah: 1 },
    activities: [
      {
        id: "fajr",
        title: "Fajr at Masjid Nabawi",
        location: "Al-Masjid an-Nabawi",
        date: today,
        time: fajr,
        type: "worship",
        done: localClock >= fajr,
      },
      {
        id: "quran",
        title: "Quran reading",
        location: "Daily reading goal",
        date: today,
        time: "07:00",
        type: "worship",
        done: localClock >= "07:00",
      },
      {
        id: "ziarah",
        title: "Visit Quba Mosque",
        location: "Quba, Madinah",
        date: today,
        time: "16:30",
        type: "visit",
        done: localClock >= "17:30",
      },
      {
        id: "raudhah",
        title: "Raudhah visit",
        location: "Al-Masjid an-Nabawi",
        date: today,
        time: "20:00",
        type: "visit",
        done: false,
      },
      {
        id: "hhr",
        title: "HHR to Makkah",
        location: "Madinah railway station",
        date: shiftDate(today, 1),
        time: "09:10",
        type: "transport",
        done: false,
      },
    ],
    savedRoute: null,
  };
}
export const names: Record<View, string> = {
  dashboard: "Dashboard",
  journey: "My Journey",
  guide: "Umrah Checklist",
  prayer: "Prayer & Quran",
  raudhah: "Raudhah Assistant",
  mobility: "Mobility Hub",
  plan: "Daily Plan",
};
export function mapUrl(destination: string, origin?: string, mode = "walking") {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}${origin ? `&origin=${encodeURIComponent(origin)}` : ""}&travelmode=${mode}`;
}
