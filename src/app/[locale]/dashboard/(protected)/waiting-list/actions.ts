"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export type ActionResult = { ok: boolean; message?: string };

export async function markNotifiedAction(id: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("waiting_list").update({ status: "notified" }).eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "waiting_list", entityId: id, details: { notified: true } });
  revalidatePath("/dashboard/waiting-list");
  return { ok: true };
}

export async function deleteWaitingEntryAction(id: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("waiting_list").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "delete", entityType: "waiting_list", entityId: id });
  revalidatePath("/dashboard/waiting-list");
  return { ok: true };
}
