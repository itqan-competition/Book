"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function BookingsFilterBar({ initialSearch }: { initialSearch: string }) {
  const t = useTranslations("dashboard.bookings");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const status = searchParams.get("status") ?? "all";

  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => updateParams({ search }), 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-xl border border-ink/10 bg-white/70 py-2.5 ps-9 pe-4 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>
      <select
        value={status}
        onChange={(e) => updateParams({ status: e.target.value })}
        className="rounded-xl border border-ink/10 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
      >
        <option value="all">{t("allStatuses")}</option>
        <option value="confirmed">{t("statusConfirmed")}</option>
        <option value="cancelled">{t("statusCancelled")}</option>
      </select>
    </div>
  );
}
