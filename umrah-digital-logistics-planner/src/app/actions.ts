"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteTripById, insertTrip, normalizeTripForm } from "@/lib/trips";

export async function createTripAction(formData: FormData) {
  const values = normalizeTripForm(formData);
  const trip = await insertTrip(values);
  revalidatePath("/");
  redirect(`/trips/${trip.id}/setup`);
}

export async function deleteTripAction(formData: FormData) {
  const id = Number(formData.get("tripId"));
  if (Number.isFinite(id)) {
    await deleteTripById(id);
  }
  revalidatePath("/");
  redirect("/");
}
