"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { CheckCircle2, Ticket } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { BookingFormState } from "./actions";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export function BookingSuccess({ result }: { result: BookingFormState }) {
  const t = useTranslations("booking");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");

  const dayLabel =
    result.dayOfWeek !== undefined ? tc(DAY_KEYS[result.dayOfWeek]) : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="ticket-card relative mx-auto max-w-lg p-10 text-center"
    >
      <span className="ticket-notch ticket-notch--start" aria-hidden />
      <span className="ticket-notch ticket-notch--end" aria-hidden />

      <motion.span
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 16 }}
        className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal/10"
      >
        <CheckCircle2 className="text-teal" size={34} />
      </motion.span>

      <h2 className="mb-1 font-display text-2xl font-bold text-teal">{t("successTitle")}</h2>

      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-stone-400">
        {t("yourBookingNumber")}
      </p>

      <motion.div
        initial={{ opacity: 0, scale: 1.5, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, rotate: -3 }}
        transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-3 flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-coral font-mono text-3xl font-bold text-coral shadow-stamp"
      >
        {result.bookingNumber}
      </motion.div>

      <div className="ticket-divider my-7" />

      <div className="flex items-center justify-center gap-2 text-sm">
        <Ticket size={15} className="text-teal" />
        <p className="font-semibold">
          {dayLabel} — {result.startTime?.slice(0, 5)}
        </p>
      </div>
      <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">{t("recurringNotice")}</p>

      <Link
        href="/my-bookings"
        className="mt-8 inline-block rounded-full bg-teal px-6 py-2.5 text-sm font-semibold text-white shadow-premium transition-transform hover:scale-105"
      >
        {tn("myBookings")}
      </Link>
    </motion.div>
  );
}
