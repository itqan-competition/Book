import { createClient } from "@/lib/supabase/server";

export interface DashboardStats {
  todayBookings: number;
  weekBookings: number;
  availableSlots: number;
  bookedSlots: number;
  studentsCount: number;
  occupancyRate: number;
  trend: { date: string; count: number }[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  const startOfTrend = new Date(startOfToday);
  startOfTrend.setDate(startOfTrend.getDate() - 13);

  const [
    { count: todayBookings },
    { count: weekBookings },
    { count: availableSlots },
    { count: bookedSlots },
    { count: studentsCount },
    { data: trendRows },
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .gte("created_at", startOfToday.toISOString()),
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .gte("created_at", startOfWeek.toISOString()),
    supabase.from("appointments").select("*", { count: "exact", head: true }).eq("status", "available"),
    supabase.from("appointments").select("*", { count: "exact", head: true }).eq("status", "booked"),
    supabase.from("students").select("*", { count: "exact", head: true }),
    supabase.from("bookings").select("created_at").gte("created_at", startOfTrend.toISOString()),
  ]);

  const trendMap = new Map<string, number>();
  for (let i = 0; i < 14; i++) {
    const d = new Date(startOfTrend);
    d.setDate(d.getDate() + i);
    trendMap.set(d.toISOString().slice(0, 10), 0);
  }
  (trendRows ?? []).forEach((row) => {
    const key = row.created_at.slice(0, 10);
    if (trendMap.has(key)) trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  });

  const totalSlots = (availableSlots ?? 0) + (bookedSlots ?? 0);
  const occupancyRate = totalSlots > 0 ? Math.round(((bookedSlots ?? 0) / totalSlots) * 100) : 0;

  return {
    todayBookings: todayBookings ?? 0,
    weekBookings: weekBookings ?? 0,
    availableSlots: availableSlots ?? 0,
    bookedSlots: bookedSlots ?? 0,
    studentsCount: studentsCount ?? 0,
    occupancyRate,
    trend: Array.from(trendMap.entries()).map(([date, count]) => ({ date, count })),
  };
}

export interface LatestBookingRow {
  id: string;
  booking_number: number;
  full_name: string;
  lesson_type: string;
  status: string;
  created_at: string;
  appointments: { day_of_week: number; start_time: string } | null;
}

export async function getLatestBookings(limit = 6): Promise<LatestBookingRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("id, booking_number, full_name, lesson_type, status, created_at, appointments(day_of_week, start_time)")
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data as unknown as LatestBookingRow[]) ?? [];
}

export interface LogRow {
  id: string;
  action: string;
  entity_type: string | null;
  created_at: string;
  admins: { full_name: string } | null;
}

export async function getRecentLogs(limit = 8): Promise<LogRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("logs")
    .select("id, action, entity_type, created_at, admins(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data as unknown as LogRow[]) ?? [];
}
