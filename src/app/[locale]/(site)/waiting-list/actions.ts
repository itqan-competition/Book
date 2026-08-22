"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const waitingSchema = z.object({
  fullName: z.string().trim().min(2).max(200),
  phone: z.string().trim().min(8).max(30),
  preferredDay: z.coerce.number().int().min(0).max(6).nullable().optional(),
  subject: z.string().trim().max(100).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export type WaitingListState = { status: "idle" | "success" | "error"; message?: string };

export async function joinWaitingList(input: {
  fullName: string;
  phone: string;
  preferredDay: number | null;
  subject: string;
  notes: string;
}): Promise<WaitingListState> {
  const parsed = waitingSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { fullName, phone, preferredDay, subject, notes } = parsed.data;

  // Deliberately not using .select() here — the public role has no SELECT
  // policy on waiting_list (by design, to keep the list admin-only-readable),
  // so a plain insert (no read-back) is the correct pattern.
  const { error } = await supabase.from("waiting_list").insert({
    full_name: fullName,
    phone,
    preferred_day: preferredDay ?? null,
    subject: subject || null,
    notes: notes || null,
  });

  if (error) {
    console.error("[joinWaitingList] error:", error.message);
    return { status: "error", message: error.message };
  }

  return { status: "success" };
}
