"use server";

import { createClient } from "@/lib/supabase/server";

export interface LookupBookingRow {
  booking_number: number;
  day_of_week: number;
  start_time: string;
  lesson_type: string;
  status: string;
}

export async function lookupBookings(
  phone: string,
  bookingNumber: number | null
): Promise<LookupBookingRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lookup_bookings", {
    p_phone: phone || null,
    p_booking_number: bookingNumber,
  });

  if (error) {
    console.error("[lookupBookings] error:", error.message);
    return [];
  }

  return (data as LookupBookingRow[]) ?? [];
}

export async function cancelBooking(
  bookingNumber: number,
  phone: string
): Promise<{ ok: boolean; message?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("cancel_booking", {
    p_booking_number: bookingNumber,
    p_phone: phone,
  });

  if (error) {
    console.error("[cancelBooking] error:", error.message);
    return { ok: false, message: error.message };
  }

  return { ok: Boolean(data) };
}
