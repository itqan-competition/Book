import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { CheckCircle2, XCircle, TrendingUp, Clock3 } from "lucide-react";
import { getReportsData } from "@/lib/reports-data";
import { StatCard } from "../stat-card";
import { ExportMenu } from "./export-menu";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.reports");
  const tc = await getTranslations("common");

  const data = await getReportsData();
  const maxOccupancy = Math.max(1, ...data.occupancyByDay.map((d) => d.available + d.booked));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>
        <ExportMenu />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CheckCircle2} label={t("totalConfirmed")} value={data.totalConfirmed} />
        <StatCard icon={XCircle} label={t("totalCancelled")} value={data.totalCancelled} />
        <StatCard
          icon={TrendingUp}
          label={t("busiestDay")}
          value={data.busiestDay ? tc(DAY_KEYS[data.busiestDay.dayOfWeek]) : "—"}
        />
        <StatCard icon={Clock3} label={t("mostRequestedTime")} value={data.mostRequestedTime?.time ?? "—"} />
      </div>

      <div className="ticket-card p-6">
        <h2 className="mb-5 font-display text-lg font-bold text-teal">{t("occupancyByDay")}</h2>
        <div className="space-y-3">
          {data.occupancyByDay.map((d) => {
            const total = d.available + d.booked;
            const bookedPct = total > 0 ? (d.booked / maxOccupancy) * 100 : 0;
            const availablePct = total > 0 ? (d.available / maxOccupancy) * 100 : 0;
            return (
              <div key={d.dayOfWeek} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-sm font-medium">{tc(DAY_KEYS[d.dayOfWeek])}</span>
                <div className="flex h-6 flex-1 overflow-hidden rounded-full bg-ink/5 dark:bg-white/5">
                  {total === 0 ? null : (
                    <>
                      <div className="h-full bg-coral" style={{ width: `${bookedPct}%` }} title={t("booked")} />
                      <div className="h-full bg-teal/40" style={{ width: `${availablePct}%` }} title={t("available")} />
                    </>
                  )}
                </div>
                <span className="w-16 shrink-0 text-end text-xs text-stone-400">
                  {d.booked}/{total || 0}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex items-center gap-5 text-xs text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" /> {t("booked")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal/40" /> {t("available")}
          </span>
        </div>
      </div>
    </div>
  );
}
