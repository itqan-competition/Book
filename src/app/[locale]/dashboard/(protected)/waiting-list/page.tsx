import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import type { WaitingListRow } from "@/lib/supabase/types";
import { WaitingRowActions } from "./waiting-row-actions";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

const STATUS_KEY: Record<string, string> = {
  waiting: "statusWaiting",
  notified: "statusNotified",
  booked: "statusBooked",
  cancelled: "statusCancelled",
};

export default async function WaitingListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.waitingList");
  const tc = await getTranslations("common");

  const supabase = await createClient();
  const { data } = await supabase.from("waiting_list").select("*").order("created_at", { ascending: false });
  const entries = (data as WaitingListRow[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      {entries.length === 0 ? (
        <p className="ticket-card p-10 text-center text-stone-500 dark:text-stone-400">{t("noResults")}</p>
      ) : (
        <div className="ticket-card overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-stone-500 dark:border-white/10 dark:text-stone-400">
                <th className="px-4 py-3 text-start">{t("name")}</th>
                <th className="px-4 py-3 text-start">{t("phone")}</th>
                <th className="px-4 py-3 text-start">{t("preferredDay")}</th>
                <th className="px-4 py-3 text-start">{t("subject")}</th>
                <th className="px-4 py-3 text-start">{t("status")}</th>
                <th className="px-4 py-3 text-end"> </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-ink/5 last:border-0 hover:bg-teal/5 dark:border-white/5">
                  <td className="px-4 py-3 font-medium">{entry.full_name}</td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400" dir="ltr">
                    {entry.phone}
                  </td>
                  <td className="px-4 py-3">
                    {entry.preferred_day !== null ? tc(DAY_KEYS[entry.preferred_day]) : "—"}
                  </td>
                  <td className="px-4 py-3">{entry.subject || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="stat-pill">{t(STATUS_KEY[entry.status] as "statusWaiting")}</span>
                  </td>
                  <td className="px-4 py-3">
                    <WaitingRowActions id={entry.id} status={entry.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
