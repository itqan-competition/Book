"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { generateScheduleAction } from "./actions";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export function GenerateScheduleForm() {
  const t = useTranslations("dashboard.appointments");
  const tc = useTranslations("common");
  const router = useRouter();
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("20:00");
  const [duration, setDuration] = useState(30);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await generateScheduleAction({
        dayOfWeek,
        startTime,
        endTime,
        durationMinutes: duration,
      });
      if (result.ok) {
        setMessage(`${t("generateSuccess")} (${result.count ?? 0})`);
        router.refresh();
      } else {
        setError(result.message ?? "Error");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="ticket-card space-y-4 p-6">
      <div className="flex items-center gap-2 text-coral">
        <Sparkles size={18} />
        <h3 className="font-display font-bold">{t("generateSchedule")}</h3>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("day")}</label>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value))}
            className="w-full rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
          >
            {DAY_KEYS.map((key, i) => (
              <option key={key} value={i}>
                {tc(key)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("startTime")}</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("endTime")}</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("slotDuration")}</label>
          <input
            type="number"
            min={5}
            max={240}
            step={5}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
          />
        </div>
      </div>

      {error && <p className="text-xs text-coral-dark">{error}</p>}
      {message && <p className="text-xs font-medium text-teal">{message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-1.5 rounded-full bg-coral px-5 py-2 text-sm font-semibold text-white shadow-stamp disabled:opacity-60"
      >
        {pending ? <Loader2 className="animate-spin" size={15} /> : <Sparkles size={15} />}
        {pending ? t("generating") : t("generate")}
      </button>
    </form>
  );
}
