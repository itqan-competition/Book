"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export type ActionResult = { ok: boolean; message?: string; count?: number };

const slotSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
});

export async function addSlotAction(input: {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const parsed = slotSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };

  if (parsed.data.endTime <= parsed.data.startTime) {
    return { ok: false, message: "invalid_time_range" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      day_of_week: parsed.data.dayOfWeek,
      start_time: parsed.data.startTime,
      end_time: parsed.data.endTime,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[addSlotAction] error:", error.message);
    return { ok: false, message: error.message };
  }

  await logAction({ adminId: admin.id, action: "create", entityType: "appointment", entityId: data.id });
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/ar");
  revalidatePath("/en");
  return { ok: true };
}

const generateSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationMinutes: z.coerce.number().int().min(5).max(240),
});

export async function generateScheduleAction(input: {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const parsed = generateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };

  const { dayOfWeek, startTime, endTime, durationMinutes } = parsed.data;
  if (endTime <= startTime) return { ok: false, message: "invalid_time_range" };

  const toMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const toTimeStr = (mins: number) => {
    const h = Math.floor(mins / 60)
      .toString()
      .padStart(2, "0");
    const m = (mins % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
  };

  const startMin = toMinutes(startTime);
  const endMin = toMinutes(endTime);
  const slots: { day_of_week: number; start_time: string; end_time: string }[] = [];

  for (let t = startMin; t + durationMinutes <= endMin; t += durationMinutes) {
    slots.push({
      day_of_week: dayOfWeek,
      start_time: toTimeStr(t),
      end_time: toTimeStr(t + durationMinutes),
    });
  }

  if (slots.length === 0) return { ok: false, message: "no_slots_generated" };

  const supabase = await createClient();
  const { error, count } = await supabase
    .from("appointments")
    .upsert(slots, { onConflict: "day_of_week,start_time", ignoreDuplicates: true, count: "exact" });

  if (error) {
    console.error("[generateScheduleAction] error:", error.message);
    return { ok: false, message: error.message };
  }

  await logAction({
    adminId: admin.id,
    action: "create",
    entityType: "appointment_batch",
    details: { dayOfWeek, count: slots.length },
  });

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/ar");
  revalidatePath("/en");
  return { ok: true, count: count ?? slots.length };
}

export async function toggleSlotOpenAction(id: string, isOpen: boolean): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("appointments").update({ is_open: isOpen }).eq("id", id);

  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "appointment", entityId: id, details: { isOpen } });
  revalidatePath("/dashboard/appointments");
  revalidatePath("/ar");
  revalidatePath("/en");
  return { ok: true };
}

export async function deleteSlotAction(id: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();

  const { data: existing } = await supabase.from("appointments").select("status").eq("id", id).maybeSingle();
  if (existing?.status === "booked") {
    return { ok: false, message: "cannot_delete_booked" };
  }

  const { error } = await supabase.from("appointments").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "delete", entityType: "appointment", entityId: id });
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/ar");
  revalidatePath("/en");
  return { ok: true };
}
