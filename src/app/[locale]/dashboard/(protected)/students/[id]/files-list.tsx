"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Download, FileText, Loader2, Trash2 } from "lucide-react";
import { getFileSignedUrlAction, deleteFileAction } from "../actions";

export interface FileEntry {
  id: string;
  title: string | null;
  file_url: string;
  file_type: string | null;
  created_at: string;
}

export function FilesList({ studentId, files }: { studentId: string; files: FileEntry[] }) {
  const t = useTranslations("dashboard.files");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleDownload(path: string) {
    startTransition(async () => {
      const result = await getFileSignedUrlAction(path);
      if (result.url) window.open(result.url, "_blank");
    });
  }

  function handleDelete(id: string, path: string) {
    if (!confirm(t("confirmDelete"))) return;
    startTransition(async () => {
      await deleteFileAction(id, studentId, path);
      router.refresh();
    });
  }

  if (files.length === 0) {
    return <p className="py-4 text-center text-sm text-stone-500 dark:text-stone-400">{t("noFiles")}</p>;
  }

  return (
    <ul className="divide-y divide-ink/10 dark:divide-white/10">
      {files.map((f) => (
        <li key={f.id} className="flex items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
              <FileText size={16} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{f.title || f.file_url.split("/").pop()}</p>
              <p className="text-xs text-stone-400">
                {new Date(f.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => handleDownload(f.file_url)}
              disabled={pending}
              title={t("download")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-teal hover:bg-teal/10 disabled:opacity-50"
            >
              {pending ? <Loader2 className="animate-spin" size={14} /> : <Download size={14} />}
            </button>
            <button
              type="button"
              onClick={() => handleDelete(f.id, f.file_url)}
              disabled={pending}
              title={t("delete")}
              className="flex h-8 w-8 items-center justify-center rounded-full text-coral hover:bg-coral/10 disabled:opacity-50"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
