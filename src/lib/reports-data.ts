import { createClient } from "@/lib/supabase/server";

export interface ReportsData {
  totalConfirmed: number;
  totalCancelled: number;
  busiestDay: { dayOfWeek: number; count: number } | null;
  mostRequestedTime: { time: string; count: number } | null;
  occupancyByDay: { dayOfWeek: number; available: number; booked: number }[];
}

export async function getReportsData(): Promise<ReportsData> {
  const supabase = await createClient();

  const [{ count: totalConfirmed }, { count: totalCancelled }, { data: bookingRows }, { data: appointmentRows }] =
    await Promise.all([
      supabase.from("bookings").select("*", { count: "exact", head: true }).eq("status", "confirmed"),
      supabase.from("bookings").select("*", { count: "exact", head: true }).eq("status", "cancelled"),
      supabase.from("bookings").select("appointments(day_of_week, start_time)"),
      supabase.from("appointments").select("day_of_week, status"),
    ]);

  const dayCounts = new Map<number, number>();
  const timeCounts = new Map<string, number>();

  (bookingRows as unknown as { appointments: { day_of_week: number; start_time: string } | null }[] | null)?.forEach(
    (row) => {
      if (!row.appointments) return;
      const { day_of_week, start_time } = row.appointments;
      dayCounts.set(day_of_week, (dayCounts.get(day_of_week) ?? 0) + 1);
      const timeKey = start_time.slice(0, 5);
      timeCounts.set(timeKey, (timeCounts.get(timeKey) ?? 0) + 1);
    }
  );

  let busiestDay: ReportsData["busiestDay"] = null;
  for (const [dayOfWeek, count] of dayCounts.entries()) {
    if (!busiestDay || count > busiestDay.count) busiestDay = { dayOfWeek, count };
  }

  let mostRequestedTime: ReportsData["mostRequestedTime"] = null;
  for (const [time, count] of timeCounts.entries()) {
    if (!mostRequestedTime || count > mostRequestedTime.count) mostRequestedTime = { time, count };
  }

  const occupancyMap = new Map<number, { available: number; booked: number }>();
  for (let i = 0; i < 7; i++) occupancyMap.set(i, { available: 0, booked: 0 });
  (appointmentRows as { day_of_week: number; status: string }[] | null)?.forEach((a) => {
    const entry = occupancyMap.get(a.day_of_week);
    if (!entry) return;
    if (a.status === "booked") entry.booked += 1;
    else entry.available += 1;
  });

  return {
    totalConfirmed: totalConfirmed ?? 0,
    totalCancelled: totalCancelled ?? 0,
    busiestDay,
    mostRequestedTime,
    occupancyByDay: Array.from(occupancyMap.entries()).map(([dayOfWeek, v]) => ({ dayOfWeek, ...v })),
  };
}
