import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { getSettings } from "@/lib/public-data";
import { SettingsEditor } from "./settings-editor";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("dashboard.settings");
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-teal">{t("title")}</h1>
      <SettingsEditor settings={settings} />
    </div>
  );
}
