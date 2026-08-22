"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, Hourglass } from "lucide-react";
import { joinWaitingList } from "./actions";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export function WaitingListForm() {
  const t = useTranslations("waitingList");
  const tc = useTranslations("common");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDay, setPreferredDay] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const result = await joinWaitingList({
      fullName,
      phone,
      preferredDay: preferredDay === "" ? null : Number(preferredDay),
      subject,
      notes,
    });

    setPending(false);
    if (result.status === "success") {
      setSuccess(true);
    } else {
      setError(result.message ?? "Error");
    }
  }

  return (
    <AnimatePresence mode="wait">
      {success ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="ticket-card mx-auto max-w-lg p-10 text-center"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 16 }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal/10"
          >
            <CheckCircle2 className="text-teal" size={34} />
          </motion.span>
          <p className="font-semibold">{t("success")}</p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="ticket-card mx-auto max-w-lg space-y-5 p-8"
        >
          <div className="mb-2 flex items-center gap-2 text-coral">
            <Hourglass size={18} />
            <span className="text-sm font-semibold">{t("title")}</span>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">{t("fullName")} *</label>
            <input
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t("phone")} *</label>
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
              <label className="mb-1.5 block text-sm font-medium">{t("preferredDate")}</label>
              <select
                value={preferredDay}
                onChange={(e) => setPreferredDay(e.target.value)}
                className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
              >
                <option value="">—</option>
                {DAY_KEYS.map((key, i) => (
                  <option key={key} value={i}>
                    {tc(key)}
                  </option>
                ))}
              </select>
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
            <label className="mb-1.5 block text-sm font-medium">{t("notes")}</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
            />
          </div>

          {error && <p className="text-sm text-coral-dark">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-coral px-6 py-3 font-semibold text-white shadow-stamp transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {pending && <Loader2 className="animate-spin" size={16} />}
            {t("submit")}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
