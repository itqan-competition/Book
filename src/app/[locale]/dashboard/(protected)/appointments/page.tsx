import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import type { AppointmentRow } from "@/lib/supabase/types";
import { AddSlotForm } from "./add-slot-form";
import { GenerateScheduleForm } from "./generate-schedule-form";
import { SlotCard } from "./slot-card";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export default async function AppointmentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.appointments");
  const tc = await getTranslations("common");

  const supabase = await createClient();
  const { data } = await supabase.from("appointments").select("*").order("start_time");
  const appointments = (data as AppointmentRow[]) ?? [];

  const byDay: Record<number, AppointmentRow[]> = {};
  for (let i = 0; i < 7; i++) byDay[i] = [];
  appointments.forEach((a) => byDay[a.day_of_week]?.push(a));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      <AddSlotForm />
      <GenerateScheduleForm />

      <div className="grid gap-4 lg:grid-cols-7">
        {DAY_KEYS.map((key, dayIndex) => (
          <div key={key} className="space-y-2">
            <h3 className="text-center font-display text-sm font-bold text-teal">{tc(key)}</h3>
            <div className="space-y-2">
              {byDay[dayIndex].length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink/15 p-3 text-center text-xs text-stone-400 dark:border-white/15">
                  {t("noSlots")}
                </p>
              ) : (
                byDay[dayIndex].map((slot) => <SlotCard key={slot.id} slot={slot} />)
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
