import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { CalendarClock, CalendarCheck2, Users, Gauge, UserPlus, CalendarRange } from "lucide-react";
import { getDashboardStats, getLatestBookings, getRecentLogs } from "@/lib/dashboard-data";
import { StatCard } from "./stat-card";
import { BookingTrendChart } from "./booking-trend-chart";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export default async function DashboardOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.overview");
  const tc = await getTranslations("common");

  const [stats, latestBookings, recentLogs] = await Promise.all([
    getDashboardStats(),
    getLatestBookings(6),
    getRecentLogs(8),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={UserPlus} label={t("todayBookings")} value={stats.todayBookings} />
        <StatCard icon={CalendarRange} label={t("weekBookings")} value={stats.weekBookings} />
        <StatCard icon={CalendarClock} label={t("availableSlots")} value={stats.availableSlots} />
        <StatCard icon={CalendarCheck2} label={t("bookedSlots")} value={stats.bookedSlots} />
        <StatCard icon={Users} label={t("studentsCount")} value={stats.studentsCount} />
        <StatCard icon={Gauge} label={t("occupancyRate")} value={`${stats.occupancyRate}%`} />
      </div>

      <div className="ticket-card p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-teal">{t("bookingTrend")}</h2>
        <BookingTrendChart data={stats.trend} locale={locale} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ticket-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-teal">{t("latestBookings")}</h2>
            <Link href="/dashboard/bookings" className="text-sm font-medium text-coral hover:underline">
              {t("viewAll")}
            </Link>
          </div>
          {latestBookings.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">{t("noActivity")}</p>
          ) : (
            <ul className="divide-y divide-ink/10 dark:divide-white/10">
              {latestBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-coral font-mono text-xs font-bold text-coral">
                      #{b.booking_number}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{b.full_name}</p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {b.appointments ? `${tc(DAY_KEYS[b.appointments.day_of_week])} — ${b.appointments.start_time.slice(0, 5)}` : "—"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      b.status === "confirmed" ? "stat-pill" : "bg-coral/10 text-coral"
                    }`}
                  >
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ticket-card p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-teal">{t("recentActivity")}</h2>
          {recentLogs.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">{t("noActivity")}</p>
          ) : (
            <ul className="divide-y divide-ink/10 dark:divide-white/10">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-3">
                  <p className="text-sm">
                    <span className="font-medium">{log.admins?.full_name ?? "—"}</span>{" "}
                    <span className="text-stone-500 dark:text-stone-400">
                      {log.action}
                      {log.entity_type ? ` · ${log.entity_type}` : ""}
                    </span>
                  </p>
                  <time className="text-xs text-stone-400">
                    {new Date(log.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
