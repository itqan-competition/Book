"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("theme");
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-9 w-9" aria-hidden />;

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={t("toggle")}
      title={isDark ? t("light") : t("dark")}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-teal transition-colors hover:bg-teal/5 dark:border-white/10 dark:text-coral"
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
