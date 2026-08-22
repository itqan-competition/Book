"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export interface ExportBookingRow {
  booking_number: number;
  full_name: string;
  phone: string;
  day_of_week: number;
  start_time: string;
  lesson_type: string;
  status: string;
  created_at: string;
}

export async function getBookingsForExport(): Promise<ExportBookingRow[]> {
  const admin = await getCurrentAdmin();
  if (!admin) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("booking_number, full_name, phone, lesson_type, status, created_at, appointments(day_of_week, start_time)")
    .order("booking_number", { ascending: true });

  if (error) {
    console.error("[getBookingsForExport] error:", error.message);
    return [];
  }

  const rows = (data as unknown as {
    booking_number: number;
    full_name: string;
    phone: string;
    lesson_type: string;
    status: string;
    created_at: string;
    appointments: { day_of_week: number; start_time: string } | null;
  }[]) ?? [];

  await logAction({ adminId: admin.id, action: "export", entityType: "bookings", details: { count: rows.length } });

  return rows.map((r) => ({
    booking_number: r.booking_number,
    full_name: r.full_name,
    phone: r.phone,
    day_of_week: r.appointments?.day_of_week ?? -1,
    start_time: r.appointments?.start_time ?? "",
    lesson_type: r.lesson_type,
    status: r.status,
    created_at: r.created_at,
  }));
}
