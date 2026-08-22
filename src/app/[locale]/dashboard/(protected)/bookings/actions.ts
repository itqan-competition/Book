"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export type ActionResult = { ok: boolean; message?: string };

export async function cancelBookingAdminAction(bookingId: string, appointmentId: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();

  const { error: bookingError } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);
  if (bookingError) return { ok: false, message: bookingError.message };

  const { error: apptError } = await supabase
    .from("appointments")
    .update({ status: "available" })
    .eq("id", appointmentId);
  if (apptError) return { ok: false, message: apptError.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "booking", entityId: bookingId, details: { cancelled: true } });

  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/ar");
  revalidatePath("/en");
  return { ok: true };
}
