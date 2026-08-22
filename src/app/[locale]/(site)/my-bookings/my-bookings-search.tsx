"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Search, XCircle } from "lucide-react";
import { lookupBookings, cancelBooking, type LookupBookingRow } from "./actions";

const STATUS_KEY: Record<string, string> = {
  confirmed: "statusConfirmed",
  cancelled: "statusCancelled",
};

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export function MyBookingsSearch() {
  const t = useTranslations("myBookings");
  const tc = useTranslations("common");
  const [phone, setPhone] = useState("");
  const [bookingNumber, setBookingNumber] = useState("");
  const [results, setResults] = useState<LookupBookingRow[] | null>(null);
  const [pending, startTransition] = useTransition();
  const [cancellingNumber, setCancellingNumber] = useState<number | null>(null);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const data = await lookupBookings(phone, bookingNumber ? Number(bookingNumber) : null);
      setResults(data);
    });
  }

  function handleCancel(bn: number) {
    if (!confirm(t("confirmCancel"))) return;
    setCancellingNumber(bn);
    startTransition(async () => {
      const result = await cancelBooking(bn, phone);
      if (result.ok) {
        setResults((prev) => prev?.map((r) => (r.booking_number === bn ? { ...r, status: "cancelled" } : r)) ?? null);
      } else {
        alert(result.message ?? "Error");
      }
      setCancellingNumber(null);
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={handleSearch} className="ticket-card mb-8 flex flex-col gap-3 p-6 sm:flex-row">
        <input
          type="tel"
          dir="ltr"
          placeholder={t("phone")}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="flex-1 rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
        <input
          type="number"
          placeholder={t("bookingNumber")}
          value={bookingNumber}
          onChange={(e) => setBookingNumber(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5 sm:w-40"
        />
        <button
          type="submit"
          disabled={pending || (!phone && !bookingNumber)}
          className="flex items-center justify-center gap-2 rounded-xl bg-coral px-6 py-2.5 font-semibold text-white shadow-stamp transition-transform hover:scale-[1.02] disabled:opacity-50"
        >
          {pending ? <Loader2 className="animate-spin" size={16} /> : <Search size={16} />}
          {pending ? t("searching") : t("search")}
        </button>
      </form>

      <AnimatePresence>
        {results !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {results.length === 0 ? (
              <p className="ticket-card p-8 text-center text-stone-500 dark:text-stone-400">
                {t("noResults")}
              </p>
            ) : (
              results.map((r, i) => (
                <motion.div
                  key={r.booking_number}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  className="ticket-card flex flex-wrap items-center gap-4 p-5"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-coral font-mono text-sm font-bold text-coral">
                    #{r.booking_number}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{tc(DAY_KEYS[r.day_of_week])}</p>
                    <p className="text-sm text-stone-500 dark:text-stone-400">{r.start_time.slice(0, 5)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="stat-pill">{t(STATUS_KEY[r.status] as "statusConfirmed")}</span>
                    {r.status === "confirmed" && (
                      <button
                        type="button"
                        onClick={() => handleCancel(r.booking_number)}
                        disabled={pending && cancellingNumber === r.booking_number}
                        className="flex items-center gap-1.5 rounded-full border border-coral/30 px-3 py-1.5 text-xs font-semibold text-coral transition-colors hover:bg-coral/5 disabled:opacity-50"
                      >
                        {pending && cancellingNumber === r.booking_number ? (
                          <Loader2 className="animate-spin" size={13} />
                        ) : (
                          <XCircle size={13} />
                        )}
                        {t("cancel")}
                      </button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
