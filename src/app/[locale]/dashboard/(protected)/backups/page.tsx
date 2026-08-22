import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateBackupButton } from "./create-backup-button";
import { BackupRowActions } from "./backup-row-actions";

interface BackupRow {
  id: string;
  file_path: string;
  file_size_bytes: number | null;
  status: string;
  created_at: string;
}

function formatBytes(bytes: number | null) {
  if (!bytes) return "—";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export default async function BackupsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.backups");
  const supabase = await createClient();
  const { data } = await supabase.from("backups").select("*").order("created_at", { ascending: false });
  const backups = (data as BackupRow[]) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>
        <CreateBackupButton />
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-coral/20 bg-coral/5 p-4 text-sm text-stone-600 dark:text-stone-300">
        <AlertTriangle className="mt-0.5 shrink-0 text-coral" size={16} />
        {t("warning")}
      </div>

      {backups.length === 0 ? (
        <p className="ticket-card p-10 text-center text-stone-500 dark:text-stone-400">{t("noResults")}</p>
      ) : (
        <div className="ticket-card overflow-x-auto">
          <table className="w-full min-w-[560px] text-start text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-stone-500 dark:border-white/10 dark:text-stone-400">
                <th className="px-4 py-3 text-start">{t("fileName")}</th>
                <th className="px-4 py-3 text-start">{t("size")}</th>
                <th className="px-4 py-3 text-start">{t("createdAt")}</th>
                <th className="px-4 py-3 text-start">{t("status")}</th>
                <th className="px-4 py-3 text-end"> </th>
              </tr>
            </thead>
            <tbody>
              {backups.map((b) => (
                <tr key={b.id} className="border-b border-ink/5 last:border-0 hover:bg-teal/5 dark:border-white/5">
                  <td className="px-4 py-3 font-medium" dir="ltr">
                    {b.file_path}
                  </td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-300">{formatBytes(b.file_size_bytes)}</td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                    {new Date(b.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
                  </td>
                  <td className="px-4 py-3">
                    <span className="stat-pill">{b.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <BackupRowActions id={b.id} filePath={b.file_path} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
