"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";
import type { SettingsValue } from "@/lib/supabase/types";

export type SettingsFormState = { status: "idle" | "success" | "error"; message?: string };

export async function saveSettingsAction(
  key: keyof SettingsValue,
  value: SettingsValue[keyof SettingsValue]
): Promise<SettingsFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) return { status: "error", message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("settings").update({ value }).eq("key", key);

  if (error) return { status: "error", message: error.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "settings", entityId: key });

  revalidatePath("/dashboard/settings");
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/booking");
  revalidatePath("/en/booking");
  return { status: "success" };
}
