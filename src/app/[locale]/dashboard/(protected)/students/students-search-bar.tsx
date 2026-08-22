"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function StudentsSearchBar({ initialSearch }: { initialSearch: string }) {
  const t = useTranslations("dashboard.students");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (search) params.set("search", search);
      else params.delete("search");
      startTransition(() => router.replace(`${pathname}?${params.toString()}`));
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="relative max-w-md">
      <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-stone-400" />
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t("searchPlaceholder")}
        className="w-full rounded-xl border border-ink/10 bg-white/70 py-2.5 ps-9 pe-4 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
      />
    </div>
  );
}
