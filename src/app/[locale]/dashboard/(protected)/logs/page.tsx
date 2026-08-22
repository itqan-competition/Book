import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { ScrollText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 25;
const ACTIONS = ["login", "logout", "create", "update", "delete", "export", "backup", "restore"] as const;

const ACTION_LABEL_KEY: Record<(typeof ACTIONS)[number], string> = {
  login: "actionLogin",
  logout: "actionLogout",
  create: "actionCreate",
  update: "actionUpdate",
  delete: "actionDelete",
  export: "actionExport",
  backup: "actionBackup",
  restore: "actionRestore",
};

export default async function LogsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ action?: string; page?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.logs");
  const page = Math.max(1, Number(sp.page) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  let query = supabase
    .from("logs")
    .select("id, action, entity_type, entity_id, created_at, admins(full_name)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (sp.action && sp.action !== "all") {
    query = query.eq("action", sp.action);
  }

  const { data, count } = await query.range(from, to);
  const logs = (data ?? []) as unknown as {
    id: string;
    action: string;
    entity_type: string | null;
    created_at: string;
    admins: { full_name: string } | null;
  }[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      <div className="flex flex-wrap gap-2">
        <Link
          href={{ pathname: "/dashboard/logs" }}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            !sp.action || sp.action === "all"
              ? "bg-teal text-white shadow-premium"
              : "border border-ink/10 text-stone-600 dark:border-white/10 dark:text-stone-300"
          }`}
        >
          {t("allActions")}
        </Link>
        {ACTIONS.map((action) => (
          <Link
            key={action}
            href={{ pathname: "/dashboard/logs", query: { action } }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              sp.action === action
                ? "bg-teal text-white shadow-premium"
                : "border border-ink/10 text-stone-600 dark:border-white/10 dark:text-stone-300"
            }`}
          >
            {t(ACTION_LABEL_KEY[action] as "actionLogin")}
          </Link>
        ))}
      </div>

      {logs.length === 0 ? (
        <p className="ticket-card p-10 text-center text-stone-500 dark:text-stone-400">{t("noResults")}</p>
      ) : (
        <div className="ticket-card overflow-x-auto">
          <table className="w-full min-w-[560px] text-start text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-stone-500 dark:border-white/10 dark:text-stone-400">
                <th className="px-4 py-3 text-start"> </th>
                <th className="px-4 py-3 text-start">{t("admin")}</th>
                <th className="px-4 py-3 text-start">{t("action")}</th>
                <th className="px-4 py-3 text-start">{t("entityType")}</th>
                <th className="px-4 py-3 text-start">{t("date")}</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-ink/5 last:border-0 hover:bg-teal/5 dark:border-white/5">
                  <td className="w-12 px-4 py-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
                      <ScrollText size={14} />
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{log.admins?.full_name ?? "—"}</td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                    {ACTIONS.includes(log.action as (typeof ACTIONS)[number])
                      ? t(ACTION_LABEL_KEY[log.action as (typeof ACTIONS)[number]] as "actionLogin")
                      : log.action}
                  </td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400">{log.entity_type ?? "—"}</td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                    {new Date(log.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={{
                pathname: "/dashboard/logs",
                query: { ...(sp.action ? { action: sp.action } : {}), ...(p > 1 ? { page: p } : {}) },
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium ${
                p === page
                  ? "bg-teal text-white shadow-premium"
                  : "border border-ink/10 text-stone-600 hover:bg-teal/5 dark:border-white/10 dark:text-stone-300"
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
