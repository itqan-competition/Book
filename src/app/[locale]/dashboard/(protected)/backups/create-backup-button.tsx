"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { DatabaseBackup, Loader2 } from "lucide-react";
import { createBackupAction } from "./actions";

export function CreateBackupButton() {
  const t = useTranslations("dashboard.backups");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleCreate() {
    startTransition(async () => {
      const result = await createBackupAction();
      if (result.ok) router.refresh();
      else alert(result.message ?? "Error");
    });
  }

  return (
    <button
      type="button"
      onClick={handleCreate}
      disabled={pending}
      className="flex items-center gap-1.5 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white shadow-premium disabled:opacity-60"
    >
      {pending ? <Loader2 className="animate-spin" size={15} /> : <DatabaseBackup size={15} />}
      {pending ? t("creating") : t("createNew")}
    </button>
  );
}
