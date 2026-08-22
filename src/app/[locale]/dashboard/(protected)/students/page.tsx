import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import type { StudentRow } from "@/lib/supabase/types";
import { StudentsSearchBar } from "./students-search-bar";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default async function StudentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ search?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.students");
  const Chevron = locale === "ar" ? ChevronLeft : ChevronRight;

  const supabase = await createClient();
  let query = supabase.from("students").select("*").order("created_at", { ascending: false });
  if (sp.search) {
    const term = sp.search.trim();
    query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
  }
  const { data } = await query;
  const students = (data as StudentRow[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>

      <StudentsSearchBar initialSearch={sp.search ?? ""} />

      {students.length === 0 ? (
        <p className="ticket-card p-10 text-center text-stone-500 dark:text-stone-400">{t("noResults")}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((s) => (
            <div key={s.id} className="ticket-card flex items-center gap-3 p-4">
              <Link
                href={{ pathname: "/dashboard/students/[id]", params: { id: s.id } }}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.full_name}</p>
                  <p className="truncate text-xs text-stone-500 dark:text-stone-400" dir="ltr">
                    {s.phone}
                  </p>
                  {s.is_blocked && (
                    <span className="mt-1 inline-block rounded-full bg-coral/10 px-2 py-0.5 text-[11px] font-semibold text-coral">
                      {t("blocked")}
                    </span>
                  )}
                </div>
                <Chevron size={16} className="shrink-0 text-stone-400" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
