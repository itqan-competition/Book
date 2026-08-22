"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { AvailableSlot } from "@/lib/supabase/types";

export async function fetchSlotsForDay(dayOfWeek: number): Promise<AvailableSlot[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_available_appointments", {
    p_day_of_week: dayOfWeek,
  });

  if (error) {
    console.error("[fetchSlotsForDay] error:", error.message);
    return [];
  }

  return (data as AvailableSlot[]) ?? [];
}

const bookingSchema = z.object({
  appointmentId: z.string().uuid(),
  fullName: z.string().trim().min(2).max(200),
  phone: z.string().trim().min(8).max(30),
  academicYear: z.string().trim().max(100).optional().or(z.literal("")),
  subject: z.string().trim().max(100).optional().or(z.literal("")),
  lessonType: z.enum(["google_meet", "zoom", "offline"]),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type BookingFormState = {
  status: "idle" | "success" | "error" | "closed" | "invalid" | "slot_taken";
  message?: string;
  bookingNumber?: number;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
};

export async function submitBooking(input: {
  appointmentId: string;
  fullName: string;
  phone: string;
  academicYear: string;
  subject: string;
  lessonType: string;
  bio: string;
}): Promise<BookingFormState> {
  const supabase = await createClient();

  // Check booking is currently open
  const { data: settingsRow } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "booking")
    .maybeSingle();

  const bookingSettings = settingsRow?.value as
    | { is_open: boolean; closed_message_ar: string; closed_message_en: string }
    | undefined;

  if (bookingSettings && bookingSettings.is_open === false) {
    return { status: "closed", message: bookingSettings.closed_message_ar };
  }

  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "invalid", message: parsed.error.issues[0]?.message };
  }

  const { appointmentId, fullName, phone, academicYear, subject, lessonType, bio } = parsed.data;

  const { data, error } = await supabase.rpc("book_appointment", {
    p_appointment_id: appointmentId,
    p_full_name: fullName,
    p_phone: phone,
    p_academic_year: academicYear || null,
    p_subject: subject || null,
    p_lesson_type: lessonType,
    p_bio: bio || null,
  });

  if (error) {
    console.error(
      "[submitBooking] RPC error:",
      JSON.stringify({ message: error.message, details: error.details, hint: error.hint, code: error.code })
    );

    if (error.message.includes("appointment_unavailable")) {
      return { status: "slot_taken" };
    }
    return { status: "error", message: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;

  if (!row) {
    console.error("[submitBooking] Unexpected empty RPC response");
    return { status: "error", message: "Unexpected server response" };
  }

  return {
    status: "success",
    bookingNumber: row.booking_number,
    dayOfWeek: row.day_of_week,
    startTime: row.start_time,
    endTime: row.end_time,
  };
}
