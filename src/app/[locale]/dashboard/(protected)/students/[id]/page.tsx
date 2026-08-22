import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { StudentRow } from "@/lib/supabase/types";
import { ToggleBlockButton } from "../toggle-block-button";
import { StudentNotesEditor } from "./student-notes-editor";
import { FileUpload } from "./file-upload";
import { FilesList, type FileEntry } from "./files-list";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

interface BookingHistoryRow {
  id: string;
  booking_number: number;
  status: string;
  created_at: string;
  appointments: { day_of_week: number; start_time: string } | null;
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.students");
  const tb = await getTranslations("dashboard.bookings");
  const tf = await getTranslations("dashboard.files");
  const tc = await getTranslations("common");

  const supabase = await createClient();
  const [{ data: student }, { data: bookings }, { data: files }] = await Promise.all([
    supabase.from("students").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("bookings")
      .select("id, booking_number, status, created_at, appointments(day_of_week, start_time)")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("files")
      .select("id, title, file_url, file_type, created_at")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const studentRow = student as StudentRow | null;
  if (!studentRow) notFound();

  const bookingHistory = (bookings as unknown as BookingHistoryRow[]) ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/students"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-coral hover:underline"
      >
        <ArrowRight className="rtl:hidden" size={15} />
        <ArrowRight className="hidden rtl:block rotate-180" size={15} />
        {t("backToList")}
      </Link>

      <div className="ticket-card space-y-6 p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-teal">{studentRow.full_name}</h1>
            <p className="text-sm text-stone-500 dark:text-stone-400" dir="ltr">
              {studentRow.phone}
            </p>
          </div>
          <ToggleBlockButton id={studentRow.id} isBlocked={studentRow.is_blocked} />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-stone-400">{t("academicYear")}</p>
            <p className="font-medium">{studentRow.academic_year || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-stone-400">{t("subject")}</p>
            <p className="font-medium">{studentRow.subject || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-stone-400">{t("joinedAt")}</p>
            <p className="font-medium">
              {new Date(studentRow.created_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US")}
            </p>
          </div>
        </div>

        {studentRow.bio && (
          <div>
            <p className="mb-1 text-xs text-stone-400">{t("bio")}</p>
            <p className="text-sm">{studentRow.bio}</p>
          </div>
        )}

        <StudentNotesEditor id={studentRow.id} initialNotes={studentRow.notes ?? ""} />
      </div>

      <div className="ticket-card p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-teal">{t("bookingHistory")}</h2>
        {bookingHistory.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">{tb("noResults")}</p>
        ) : (
          <ul className="divide-y divide-ink/10 dark:divide-white/10">
            {bookingHistory.map((b) => (
              <li key={b.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-coral font-mono text-xs font-bold text-coral">
                    #{b.booking_number}
                  </span>
                  <p className="text-sm">
                    {b.appointments ? `${tc(DAY_KEYS[b.appointments.day_of_week])} — ${b.appointments.start_time.slice(0, 5)}` : "—"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    b.status === "confirmed" ? "stat-pill" : "bg-coral/10 text-coral"
                  }`}
                >
                  {b.status === "confirmed" ? tb("statusConfirmed") : tb("statusCancelled")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ticket-card p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-teal">{tf("title")}</h2>
        <FileUpload studentId={studentRow.id} />
        <div className="mt-2">
          <FilesList studentId={studentRow.id} files={(files as FileEntry[]) ?? []} />
        </div>
      </div>
    </div>
  );
}
