"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, Ticket } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({
  adminName,
  children,
}: {
  adminName: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Auto-close the mobile menu whenever the user navigates to a new page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-paper dark:bg-night">
      <div className="hidden lg:block">
        <DashboardSidebar adminName={adminName} />
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-hidden />
          <div className="relative">
            <DashboardSidebar adminName={adminName} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center justify-between border-b border-ink/10 bg-paper px-4 dark:border-white/10 dark:bg-night lg:hidden">
          <span className="flex items-center gap-2 font-display text-sm font-bold text-teal">
            <span className="flex h-7 w-7 -rotate-6 items-center justify-center rounded-md bg-teal text-white">
              <Ticket size={13} />
            </span>
            لوحة الحجز
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 dark:border-white/10"
            aria-label="menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
