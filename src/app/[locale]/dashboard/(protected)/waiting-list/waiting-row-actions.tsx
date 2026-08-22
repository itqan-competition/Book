"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, CheckCheck, Trash2 } from "lucide-react";
import { markNotifiedAction, deleteWaitingEntryAction } from "./actions";

export function WaitingRowActions({ id, status }: { id: string; status: string }) {
  const t = useTranslations("dashboard.waitingList");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleNotify() {
    startTransition(async () => {
      await markNotifiedAction(id);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(t("confirmDelete"))) return;
    startTransition(async () => {
      const result = await deleteWaitingEntryAction(id);
      if (result.ok) router.refresh();
      else alert(result.message ?? "Error");
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {status === "waiting" && (
        <button
          type="button"
          onClick={handleNotify}
          disabled={pending}
          title={t("markNotified")}
          className="flex h-8 w-8 items-center justify-center rounded-full text-teal hover:bg-teal/10 disabled:opacity-50"
        >
          {pending ? <Loader2 className="animate-spin" size={14} /> : <CheckCheck size={14} />}
        </button>
      )}
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        title={t("delete")}
        className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-50"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
