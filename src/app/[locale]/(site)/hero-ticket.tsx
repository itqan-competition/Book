"use client";

import { motion } from "framer-motion";
import { Clock, Ticket, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function HeroTicket() {
  const t = useTranslations();

  return (
    <div className="relative mx-auto w-full max-w-sm">
      {/* ambient floating accents */}
      <motion.span
        className="absolute -end-4 -top-6 h-16 w-16 rounded-2xl bg-coral/15"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="absolute -bottom-8 -start-6 h-20 w-20 rounded-full bg-teal/10"
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40, rotate: -6, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, rotate: -3, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="ticket-card relative p-7"
      >
        <span className="ticket-notch ticket-notch--start" aria-hidden />
        <span className="ticket-notch ticket-notch--end" aria-hidden />

        <div className="mb-5 flex items-center justify-between">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal text-white">
            <Ticket size={18} />
          </span>
          <span className="stat-pill">
            <CheckCircle2 size={12} />
            {t("myBookings.statusConfirmed")}
          </span>
        </div>

        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
          {t("booking.yourAppointment")}
        </p>
        <p className="mb-5 font-display text-xl font-bold text-teal">{t("sections.step1")}</p>

        <div className="ticket-divider my-5" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
            <Clock size={16} />
            <span className="font-semibold text-ink dark:text-paper">10:30</span>
          </div>
          <motion.div
            initial={{ scale: 0.6, opacity: 0, rotate: 8 }}
            animate={{ scale: 1, opacity: 1, rotate: -3 }}
            transition={{ delay: 0.5, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-lg border-2 border-coral px-3 py-1 font-mono text-sm font-bold text-coral"
          >
            #1042
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
