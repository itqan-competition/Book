"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Menu, X, Ticket } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";

export function SiteHeader() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/" as const, label: t("home") },
    { href: "/my-bookings" as const, label: t("myBookings") },
    { href: "/waiting-list" as const, label: t("waitingList") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur-xl dark:border-white/10 dark:bg-night/85">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-teal">
          <span className="flex h-8 w-8 -rotate-6 items-center justify-center rounded-lg bg-teal text-white shadow-sm">
            <Ticket size={16} />
          </span>
          <span className="hidden sm:inline">منصة الحجز</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-stone-600 transition-colors hover:text-teal dark:text-stone-300 dark:hover:text-coral"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <Link
            href="/booking"
            className="hidden rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white shadow-premium transition-transform hover:scale-105 sm:inline-flex"
          >
            {t("booking")}
          </Link>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 dark:border-white/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="container flex flex-col gap-1 border-t border-ink/10 pb-4 pt-2 dark:border-white/10 lg:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-teal/5"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex items-center gap-2 px-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <Link
            href="/booking"
            onClick={() => setOpen(false)}
            className="mx-3 mt-2 rounded-full bg-teal px-4 py-2.5 text-center text-sm font-semibold text-white"
          >
            {t("booking")}
          </Link>
        </div>
      )}
    </header>
  );
}
