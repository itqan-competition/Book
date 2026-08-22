"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, ShieldOff, ShieldCheck } from "lucide-react";
import { toggleBlockAction } from "./actions";

export function ToggleBlockButton({ id, isBlocked }: { id: string; isBlocked: boolean }) {
  const t = useTranslations("dashboard.students");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleToggle() {
    if (!isBlocked && !confirm(t("confirmBlock"))) return;
    startTransition(async () => {
      const result = await toggleBlockAction(id, !isBlocked);
      if (result.ok) router.refresh();
      else alert(result.message ?? "Error");
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
        isBlocked
          ? "border-teal/30 text-teal hover:bg-teal/5"
          : "border-coral/30 text-coral hover:bg-coral/5"
      }`}
    >
      {pending ? (
        <Loader2 className="animate-spin" size={13} />
      ) : isBlocked ? (
        <ShieldCheck size={13} />
      ) : (
        <ShieldOff size={13} />
      )}
      {isBlocked ? t("unblock") : t("block")}
    </button>
  );
}
