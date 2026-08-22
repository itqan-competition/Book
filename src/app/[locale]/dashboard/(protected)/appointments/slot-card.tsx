"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Lock, LockOpen, Trash2 } from "lucide-react";
import { toggleSlotOpenAction, deleteSlotAction } from "./actions";
import type { AppointmentRow } from "@/lib/supabase/types";

export function SlotCard({ slot }: { slot: AppointmentRow }) {
  const t = useTranslations("dashboard.appointments");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const isBooked = slot.status === "booked";

  function handleToggle() {
    startTransition(async () => {
      await toggleSlotOpenAction(slot.id, !slot.is_open);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(t("confirmDelete"))) return;
    startTransition(async () => {
      const result = await deleteSlotAction(slot.id);
      if (result.ok) {
        router.refresh();
      } else if (result.message === "cannot_delete_booked") {
        alert(t("cannotDeleteBooked"));
      } else {
        alert(result.message ?? "Error");
      }
    });
  }

  const statusLabel = isBooked ? t("booked") : slot.is_open ? t("available") : t("closed");
  const statusClass = isBooked
    ? "bg-coral/10 text-coral"
    : slot.is_open
      ? "stat-pill"
      : "bg-ink/10 text-stone-500 dark:bg-white/10 dark:text-stone-400";

  return (
    <div className="ticket-card flex items-center justify-between gap-2 p-3.5">
      <div>
        <p className="font-mono text-sm font-bold">{slot.start_time.slice(0, 5)}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusClass}`}>
          {statusLabel}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {!isBooked && (
          <button
            type="button"
            onClick={handleToggle}
            disabled={pending}
            title={slot.is_open ? t("close") : t("open")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-teal hover:bg-teal/10 disabled:opacity-50"
          >
            {pending ? <Loader2 className="animate-spin" size={14} /> : slot.is_open ? <LockOpen size={14} /> : <Lock size={14} />}
          </button>
        )}
        <button
          type="button"
          onClick={handleDelete}
          disabled={pending || isBooked}
          title={t("delete")}
          className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-30"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
