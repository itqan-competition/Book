"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { CalendarDays, ListChecks, UserPen, Sparkles } from "lucide-react";

const STEP_ICONS = [CalendarDays, ListChecks, UserPen, Sparkles];
const STEP_KEYS = ["step1", "step2", "step3", "step4"] as const;

export function HowItWorks() {
  const t = useTranslations("sections");

  return (
    <section className="border-t border-ink/10 bg-paper-sand/60 py-24 dark:border-white/10 dark:bg-white/[0.02]">
      <div className="container">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center font-display text-3xl font-bold sm:text-4xl"
        >
          {t("howItWorks")}
        </motion.h2>

        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* connecting perforation line, desktop only */}
          <div className="absolute top-14 hidden h-px w-full border-t border-dashed border-teal/25 lg:block" />

          {STEP_KEYS.map((key, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="ticket-card relative z-10 flex flex-col items-center gap-3 p-8 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal text-white">
                  <Icon size={22} />
                </span>
                <span className="font-mono text-xs font-semibold text-coral">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-medium">{t(key)}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
