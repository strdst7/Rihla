"use server";

import { db } from "@/db";
import { bookings, riteProgress, tasks, trips } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { addDays } from "@/lib/dates";
import { normalizeTripForm, setRiteDone } from "@/lib/trips";

function revalidateTrip(tripId: number) {
  revalidatePath(`/trips/${tripId}`, "layout");
  revalidatePath("/");
}

export async function toggleTaskAction(formData: FormData) {
  const taskId = Number(formData.get("taskId"));
  if (!Number.isFinite(taskId)) return;
  const [row] = await db
    .update(tasks)
    .set({ done: sql`not ${tasks.done}` })
    .where(eq(tasks.id, taskId))
    .returning({ tripId: tasks.tripId });
  if (row) revalidateTrip(row.tripId);
}

export async function toggleRiteAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  const stepKey = String(formData.get("stepKey") ?? "");
  const done = String(formData.get("done") ?? "false") === "true";
  if (!Number.isFinite(tripId) || !stepKey) return;
  await setRiteDone(tripId, stepKey, done);
  revalidateTrip(tripId);
}

export async function resetRitesAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  if (!Number.isFinite(tripId)) return;
  await db.delete(riteProgress).where(eq(riteProgress.tripId, tripId));
  revalidateTrip(tripId);
}

export async function addBookingAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  if (!Number.isFinite(tripId)) return;
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  await db.insert(bookings).values({
    tripId,
    kind: String(formData.get("kind") ?? "ride").slice(0, 30),
    provider: String(formData.get("provider") ?? "").trim().slice(0, 60),
    title: title.slice(0, 160),
    reference: String(formData.get("reference") ?? "").trim().slice(0, 80),
    whenText: String(formData.get("whenText") ?? "").trim().slice(0, 80),
    fromPlace: String(formData.get("fromPlace") ?? "").trim().slice(0, 120),
    toPlace: String(formData.get("toPlace") ?? "").trim().slice(0, 120),
    status: String(formData.get("status") ?? "planned").slice(0, 20),
    notes: String(formData.get("notes") ?? "").trim().slice(0, 300),
  });
  revalidateTrip(tripId);
}

export async function deleteBookingAction(formData: FormData) {
  const id = Number(formData.get("bookingId"));
  if (!Number.isFinite(id)) return;
  const [row] = await db
    .delete(bookings)
    .where(eq(bookings.id, id))
    .returning({ tripId: bookings.tripId });
  if (row) revalidateTrip(row.tripId);
}

export async function updateStatusAction(formData: FormData) {
  const id = Number(formData.get("bookingId"));
  const status = String(formData.get("status") ?? "planned");
  if (!Number.isFinite(id)) return;
  const [row] = await db
    .update(bookings)
    .set({ status })
    .where(eq(bookings.id, id))
    .returning({ tripId: bookings.tripId });
  if (row) revalidateTrip(row.tripId);
}

export async function updateTripAction(formData: FormData) {
  const tripId = Number(formData.get("tripId"));
  if (!Number.isFinite(tripId)) return;
  const values = normalizeTripForm(formData);
  const endDate = addDays(values.startDate, values.nightsMakkah + values.nightsMadinah);
  await db
    .update(trips)
    .set({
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
    .where(eq(trips.id, tripId));
  revalidateTrip(tripId);
}
