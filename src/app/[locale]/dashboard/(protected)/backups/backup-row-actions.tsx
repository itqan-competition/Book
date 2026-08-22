"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Download, RotateCcw, Trash2, Loader2 } from "lucide-react";
import { deleteBackupAction, getBackupDownloadUrlAction, restoreBackupAction } from "./actions";

export function BackupRowActions({ id, filePath }: { id: string; filePath: string }) {
  const t = useTranslations("dashboard.backups");
  const router = useRouter();
  const [downloading, startDownload] = useTransition();
  const [restoring, startRestore] = useTransition();
  const [deleting, startDelete] = useTransition();

  function handleDownload() {
    startDownload(async () => {
      const result = await getBackupDownloadUrlAction(filePath);
      if (result.url) window.open(result.url, "_blank");
      else alert(result.message ?? "Error");
    });
  }

  function handleRestore() {
    if (!confirm(t("confirmRestore"))) return;
    startRestore(async () => {
      const result = await restoreBackupAction(filePath);
      if (result.ok) {
        alert(t("restoreSuccess"));
        router.refresh();
      } else {
        alert(result.message ?? "Error");
      }
    });
  }

  function handleDelete() {
    if (!confirm(t("confirmDelete"))) return;
    startDelete(async () => {
      const result = await deleteBackupAction(id, filePath);
      if (result.ok) router.refresh();
      else alert(result.message ?? "Error");
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        title={t("download")}
        className="flex h-8 w-8 items-center justify-center rounded-full text-teal hover:bg-teal/10 disabled:opacity-50"
      >
        {downloading ? <Loader2 className="animate-spin" size={14} /> : <Download size={14} />}
      </button>
      <button
        type="button"
        onClick={handleRestore}
        disabled={restoring}
        title={t("restore")}
        className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-50"
      >
        {restoring ? <Loader2 className="animate-spin" size={14} /> : <RotateCcw size={14} />}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        title={t("delete")}
        className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-50"
      >
        {deleting ? <Loader2 className="animate-spin" size={14} /> : <Trash2 size={14} />}
      </button>
    </div>
  );
}
