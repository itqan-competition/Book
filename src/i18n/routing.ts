import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/booking": "/booking",
    "/my-bookings": "/my-bookings",
    "/waiting-list": "/waiting-list",
    "/dashboard": "/dashboard",
    "/dashboard/login": "/dashboard/login",
    "/dashboard/appointments": "/dashboard/appointments",
    "/dashboard/bookings": "/dashboard/bookings",
    "/dashboard/bookings/[id]": "/dashboard/bookings/[id]",
    "/dashboard/students": "/dashboard/students",
    "/dashboard/students/[id]": "/dashboard/students/[id]",
    "/dashboard/waiting-list": "/dashboard/waiting-list",
    "/dashboard/settings": "/dashboard/settings",
    "/dashboard/reports": "/dashboard/reports",
    "/dashboard/logs": "/dashboard/logs",
    "/dashboard/backups": "/dashboard/backups",
  },
});

export type AppLocale = (typeof routing.locales)[number];

export function isValidLocale(value: string): value is AppLocale {
  return (routing.locales as readonly string[]).includes(value);
}
