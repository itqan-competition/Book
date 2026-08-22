"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useRouter as useNextRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  LogOut,
  CalendarClock,
  BookOpenCheck,
  Users,
  Hourglass,
  Settings,
  BarChart3,
  ScrollText,
  DatabaseBackup,
  ExternalLink,
  Ticket,
  Moon,
  Sun,
  Languages,
} from "lucide-react";
import { routing } from "@/i18n/routing";
import { signOut } from "./actions";

export function DashboardSidebar({ adminName }: { adminName: string }) {
  const t = useTranslations("dashboard.nav");
  const pathname = usePathname();
  const locale = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const nextRouter = useNextRouter();
  const nextPathname = usePathname();
  const searchParams = useSearchParams();

  function switchLocale() {
    const nextLocale = locale === "ar" ? "en" : "ar";
    const segments = nextPathname.split("/").filter(Boolean);
    if (routing.locales.includes(segments[0] as (typeof routing.locales)[number])) {
      segments[0] = nextLocale;
    } else {
      segments.unshift(nextLocale);
    }
    const newPath = "/" + segments.join("/");
    const query = searchParams.toString();
    nextRouter.push(query ? `${newPath}?${query}` : newPath);
  }

  const links = [
    { href: "/dashboard" as const, label: t("overview"), icon: LayoutDashboard },
    { href: "/dashboard/appointments" as const, label: t("appointments"), icon: CalendarClock },
    { href: "/dashboard/bookings" as const, label: t("bookings"), icon: BookOpenCheck },
    { href: "/dashboard/students" as const, label: t("students"), icon: Users },
    { href: "/dashboard/waiting-list" as const, label: t("waitingList"), icon: Hourglass },
    { href: "/dashboard/reports" as const, label: t("reports"), icon: BarChart3 },
    { href: "/dashboard/settings" as const, label: t("settings"), icon: Settings },
    { href: "/dashboard/logs" as const, label: t("logs"), icon: ScrollText },
    { href: "/dashboard/backups" as const, label: t("backups"), icon: DatabaseBackup },
  ];

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-e border-white/10 bg-ink text-paper">
      <div className="flex items-center gap-2 border-b border-white/10 px-6 py-5">
        <span className="flex h-8 w-8 -rotate-6 items-center justify-center rounded-lg bg-coral text-white">
          <Ticket size={16} />
        </span>
        <span className="font-display text-sm font-bold">لوحة الحجز</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? "bg-coral/15 text-coral" : "text-paper/75 hover:bg-white/5 hover:text-paper"
              }`}
            >
              <Icon size={17} />
              {link.label}
            </Link>
          );
        })}

        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-paper/60 hover:bg-white/5 hover:text-paper"
        >
          <ExternalLink size={17} />
          {t("viewSite")}
        </Link>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-2 px-2">
          <button
            type="button"
            onClick={switchLocale}
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-medium text-paper/80 transition-colors hover:bg-white/5"
          >
            <Languages size={14} />
            {locale === "ar" ? "EN" : "AR"}
          </button>
          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-paper/80 transition-colors hover:bg-white/5"
              aria-label="theme"
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          )}
        </div>
        <p className="mb-2 truncate px-2 text-xs text-paper/50">{adminName}</p>
        <form action={() => signOut(locale)}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-paper/75 transition-colors hover:bg-coral/10 hover:text-coral"
          >
            <LogOut size={17} />
            {t("logout")}
          </button>
        </form>
      </div>
    </aside>
  );
}
