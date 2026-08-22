"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Clock, CalendarX } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AvailableSlot } from "@/lib/supabase/types";
import { fetchSlotsForDay, type BookingFormState } from "./actions";
import { BookingForm } from "./booking-form";
import { BookingSuccess } from "./booking-success";

// 0 = Sunday ... 6 = Saturday (matches JS Date.getDay())
const WEEK_DAYS = [
  { value: 0, key: "sunday" },
  { value: 1, key: "monday" },
  { value: 2, key: "tuesday" },
  { value: 3, key: "wednesday" },
  { value: 4, key: "thursday" },
  { value: 5, key: "friday" },
  { value: 6, key: "saturday" },
] as const;

export function BookingFlow({ bookingOpen }: { bookingOpen: boolean }) {
  const t = useTranslations("booking");
  const tc = useTranslations("common");
  const locale = useLocale();

  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDay());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, startLoadingSlots] = useTransition();
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [result, setResult] = useState<BookingFormState | null>(null);

  useEffect(() => {
    startLoadingSlots(async () => {
      const data = await fetchSlotsForDay(selectedDay);
      setSlots(data);
    });
  }, [selectedDay]);

  if (!bookingOpen) {
    return (
      <div className="ticket-card mx-auto max-w-lg p-10 text-center">
        <CalendarX className="mx-auto mb-3 text-coral" size={40} />
        <h2 className="mb-2 font-display text-xl font-bold">{t("closedTitle")}</h2>
        <Link href="/waiting-list" className="mt-4 inline-block font-medium text-teal underline underline-offset-4">
          {t("joinWaitingList")}
        </Link>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {result ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <BookingSuccess result={result} />
        </motion.div>
      ) : selectedSlot ? (
        <motion.div
          key="form"
          initial={{ opacity: 0, x: locale === "ar" ? -24 : 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: locale === "ar" ? 24 : -24 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <BookingForm slot={selectedSlot} onBack={() => setSelectedSlot(null)} onResult={setResult} />
        </motion.div>
      ) : (
        <motion.div
          key="picker"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-3xl"
        >
          {/* Day picker — fixed weekly schedule, no date navigation */}
          <div className="mb-8">
            <h3 className="mb-3 font-display text-lg font-bold">{t("selectDay")}</h3>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {WEEK_DAYS.map((day) => {
                const isSelected = day.value === selectedDay;
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => {
                      setSelectedDay(day.value);
                      setSlots([]);
                    }}
                    className={`relative rounded-2xl border p-3.5 text-center text-sm font-semibold transition-colors ${
                      isSelected ? "border-transparent text-white" : "border-ink/10 hover:bg-teal/5 dark:border-white/10"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="day-indicator"
                        className="absolute inset-0 rounded-2xl bg-teal shadow-premium"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative">{tc(day.key)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slots */}
          <div>
            <h3 className="mb-3 font-display text-lg font-bold">{t("selectSlot")}</h3>
            {loadingSlots ? (
              <div className="flex justify-center py-16">
                <Loader2 className="animate-spin text-teal" size={28} />
              </div>
            ) : slots.length === 0 ? (
              <div className="ticket-card p-10 text-center">
                <p className="text-stone-500 dark:text-stone-400">{t("noSlots")}</p>
                <Link href="/waiting-list" className="mt-4 inline-block font-medium text-teal underline underline-offset-4">
                  {t("joinWaitingList")}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {slots.map((slot, i) => (
                  <motion.button
                    key={slot.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedSlot(slot)}
                    className="ticket-card flex items-center justify-center gap-2 p-4 font-semibold text-teal"
                  >
                    <Clock size={15} />
                    {slot.start_time.slice(0, 5)}
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
