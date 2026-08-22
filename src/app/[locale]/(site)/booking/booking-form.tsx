"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Clock } from "lucide-react";
import type { AvailableSlot } from "@/lib/supabase/types";
import { submitBooking, type BookingFormState } from "./actions";

export function BookingForm({
  slot,
  onBack,
  onResult,
}: {
  slot: AvailableSlot;
  onBack: () => void;
  onResult: (result: BookingFormState) => void;
}) {
  const t = useTranslations("booking");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [subject, setSubject] = useState("");
  const [lessonType, setLessonType] = useState<"google_meet" | "zoom" | "offline">("zoom");
  const [bio, setBio] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const result = await submitBooking({
      appointmentId: slot.id,
      fullName,
      phone,
      academicYear,
      subject,
      lessonType,
      bio,
    });

    setPending(false);

    if (result.status === "success") {
      onResult(result);
    } else if (result.status === "slot_taken") {
      setError(t("slotTaken"));
    } else {
      setError(result.message ?? t("tryAgain"));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="ticket-card mx-auto max-w-lg space-y-5 p-8">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-500 dark:text-stone-400">
        <Clock size={15} className="text-coral" />
        {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          {t("fullName")} <span className="text-coral">*</span>
        </label>
        <input
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">
          {t("phone")} <span className="text-coral">*</span>
        </label>
        <input
          required
          type="tel"
          dir="ltr"
          minLength={8}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t("academicYear")}</label>
          <input
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t("subject")}</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">{t("lessonType")}</label>
        <div className="grid grid-cols-3 gap-2">
          {(["google_meet", "zoom", "offline"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setLessonType(type)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                lessonType === type
                  ? "border-coral bg-coral text-white"
                  : "border-ink/10 hover:bg-teal/5 dark:border-white/10"
              }`}
            >
              {t(type === "google_meet" ? "googleMeet" : type === "zoom" ? "zoom" : "offline")}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium">{t("bio")}</label>
        <textarea
          rows={3}
          placeholder={t("bioPlaceholder")}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>

      {error && <p className="text-sm text-coral-dark">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-coral px-6 py-3 font-semibold text-white shadow-stamp transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {pending && <Loader2 className="animate-spin" size={16} />}
          {pending ? t("confirming") : t("confirm")}
        </button>
        <button
          type="button"
          onClick={onBack}
          disabled={pending}
          className="rounded-full border border-ink/10 px-6 py-3 font-medium transition-colors hover:bg-stone-50 dark:border-white/10 dark:hover:bg-white/5"
        >
          {t("back")}
        </button>
      </div>
    </form>
  );
}
