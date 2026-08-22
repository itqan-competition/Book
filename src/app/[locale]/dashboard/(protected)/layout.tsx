import { isValidLocale } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { DashboardShell } from "./dashboard-shell";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect({ href: "/dashboard/login", locale });
  }

  return <DashboardShell adminName={admin!.full_name}>{children}</DashboardShell>;
}
