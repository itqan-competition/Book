import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { Ticket } from "lucide-react";
import { LoginForm } from "./login-form";

export default async function DashboardLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.login");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 dark:bg-night">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-3 flex h-12 w-12 -rotate-6 items-center justify-center rounded-2xl bg-teal text-white shadow-premium">
          <Ticket size={22} />
        </span>
        <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{t("subtitle")}</p>
      </div>

      <LoginForm />

      <Link href="/" className="mt-8 text-sm font-medium text-coral hover:underline">
        {t("backToSite")}
      </Link>
    </div>
  );
}
