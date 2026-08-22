import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import { BookingsFilterBar } from "./bookings-filter-bar";
import { CancelBookingButton } from "./cancel-booking-button";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

interface Row {
  id: string;
  booking_number: number;
  full_name: string;
  phone: string;
  lesson_type: string;
  status: string;
  created_at: string;
  appointment_id: string;
  appointments: { day_of_week: number; start_time: string } | null;
}

export default async function BookingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.bookings");
  const tc = await getTranslations("common");

  const supabase = await createClient();
  let query = supabase
    .from("bookings")
    .select(
      "id, booking_number, full_name, phone, lesson_type, status, created_at, appointment_id, appointments(day_of_week, start_time)"
    )
    .order("created_at", { ascending: false });

  if (sp.status && sp.status !== "all") {
    query = query.eq("status", sp.status);
  }
  if (sp.search) {
    const term = sp.search.trim();
    const numeric = Number(term);
    if (!Number.isNaN(numeric) && term !== "") {
      query = query.or(`booking_number.eq.${numeric},full_name.ilike.%${term}%,phone.ilike.%${term}%`);
    } else {
      query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
    }
  }

  const { data } = await query;
  const bookings = (data as unknown as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      <BookingsFilterBar initialSearch={sp.search ?? ""} />

      <div className="ticket-card overflow-x-auto">
        <table className="w-full min-w-[720px] text-start text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-stone-500 dark:border-white/10 dark:text-stone-400">
              <th className="px-4 py-3 text-start">{t("number")}</th>
              <th className="px-4 py-3 text-start">{t("name")}</th>
              <th className="px-4 py-3 text-start">{t("phone")}</th>
              <th className="px-4 py-3 text-start">{t("day")}</th>
              <th className="px-4 py-3 text-start">{t("time")}</th>
              <th className="px-4 py-3 text-start">{t("status")}</th>
              <th className="px-4 py-3 text-end">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-stone-500 dark:text-stone-400">
                  {t("noResults")}
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="border-b border-ink/5 last:border-0 hover:bg-teal/5 dark:border-white/5">
                  <td className="px-4 py-3 font-mono font-bold text-coral">#{b.booking_number}</td>
                  <td className="px-4 py-3 font-medium">{b.full_name}</td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400" dir="ltr">
                    {b.phone}
                  </td>
                  <td className="px-4 py-3">{b.appointments ? tc(DAY_KEYS[b.appointments.day_of_week]) : "—"}</td>
                  <td className="px-4 py-3">{b.appointments?.start_time.slice(0, 5) ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        b.status === "confirmed" ? "stat-pill" : "bg-coral/10 text-coral"
                      }`}
                    >
                      {b.status === "confirmed" ? t("statusConfirmed") : t("statusCancelled")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      {b.status === "confirmed" && (
                        <CancelBookingButton bookingId={b.id} appointmentId={b.appointment_id} />
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
