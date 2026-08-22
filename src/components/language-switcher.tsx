"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Languages } from "lucide-react";
import { routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const nextLocale = locale === "ar" ? "en" : "ar";

  function handleSwitch() {
    const segments = pathname.split("/").filter(Boolean);
    if (routing.locales.includes(segments[0] as (typeof routing.locales)[number])) {
      segments[0] = nextLocale;
    } else {
      segments.unshift(nextLocale);
    }
    const newPath = "/" + segments.join("/");
    const query = searchParams.toString();
    router.push(query ? `${newPath}?${query}` : newPath);
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      className="flex h-9 items-center gap-1.5 rounded-full border border-ink/10 px-3 text-sm font-medium text-teal transition-colors hover:bg-teal/5 dark:border-white/10 dark:text-coral"
    >
      <Languages size={15} />
      {t("switch")}
    </button>
  );
}
