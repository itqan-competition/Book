import { createClient } from "@/lib/supabase/server";
import type { AvailableSlot, SettingsValue } from "@/lib/supabase/types";

export async function getSettings(): Promise<Partial<SettingsValue>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("settings").select("key, value");

  if (error) {
    console.error("[getSettings] error:", error.message);
    return {};
  }

  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value])) as Partial<SettingsValue>;
}

export async function getAvailableSlots(dayOfWeek: number): Promise<AvailableSlot[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_available_appointments", {
    p_day_of_week: dayOfWeek,
  });

  if (error) {
    console.error("[getAvailableSlots] error:", error.message);
    return [];
  }

  return (data as AvailableSlot[]) ?? [];
}
