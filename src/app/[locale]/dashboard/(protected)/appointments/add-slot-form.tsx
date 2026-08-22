"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Plus } from "lucide-react";
import { addSlotAction } from "./actions";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

export function AddSlotForm() {
  const t = useTranslations("dashboard.appointments");
  const tc = useTranslations("common");
  const router = useRouter();
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addSlotAction({ dayOfWeek, startTime, endTime });
      if (result.ok) {
        router.refresh();
      } else {
        setError(result.message ?? "Error");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="ticket-card flex flex-wrap items-end gap-3 p-5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("day")}</label>
        <select
          value={dayOfWeek}
          onChange={(e) => setDayOfWeek(Number(e.target.value))}
          className="rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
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
          className="rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">{t("endTime")}</label>
        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-1.5 rounded-full bg-teal px-5 py-2 text-sm font-semibold text-white shadow-premium disabled:opacity-60"
      >
        {pending ? <Loader2 className="animate-spin" size={15} /> : <Plus size={15} />}
        {pending ? t("adding") : t("add")}
      </button>
      {error && <p className="w-full text-xs text-coral-dark">{error}</p>}
    </form>
  );
}
