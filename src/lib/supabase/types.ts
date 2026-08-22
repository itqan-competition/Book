export type Locale = "ar" | "en";
export type LessonType = "google_meet" | "zoom" | "offline";
export type BookingStatus = "confirmed" | "cancelled";

export interface AppointmentRow {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_open: boolean;
  status: "available" | "booked";
  created_at: string;
  updated_at: string;
}

export interface AvailableSlot {
  id: string;
  start_time: string;
  end_time: string;
}

export interface BookingRow {
  id: string;
  booking_number: number;
  appointment_id: string;
  student_id: string;
  full_name: string;
  phone: string;
  academic_year: string | null;
  subject: string | null;
  lesson_type: LessonType;
  bio: string | null;
  status: BookingStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentRow {
  id: string;
  full_name: string;
  phone: string;
  academic_year: string | null;
  subject: string | null;
  lesson_type: LessonType | null;
  bio: string | null;
  attendance_count: number;
  absence_count: number;
  cancellation_count: number;
  notes: string | null;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

export interface WaitingListRow {
  id: string;
  full_name: string;
  phone: string;
  preferred_day: number | null;
  subject: string | null;
  notes: string | null;
  status: "waiting" | "notified" | "booked" | "cancelled";
  created_at: string;
  updated_at: string;
}

export interface SettingsValue {
  teacher: {
    name_ar: string;
    name_en: string;
    bio_ar: string;
    bio_en: string;
    photo_url: string | null;
    logo_url: string | null;
  };
  booking: {
    is_open: boolean;
    slot_duration_minutes: number;
    closed_message_ar: string;
    closed_message_en: string;
  };
  links: {
    google_meet: string;
    zoom: string;
    whatsapp: string;
    telegram: string;
    website: string;
    show_google_meet: boolean;
    show_zoom: boolean;
    show_whatsapp: boolean;
    show_telegram: boolean;
    show_website: boolean;
  };
  theme: {
    primary_color: string;
    accent_color: string;
    default_locale: Locale;
  };
}
