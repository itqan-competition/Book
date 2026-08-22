import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { MyBookingsSearch } from "./my-bookings-search";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "myBookings" });
  return { title: t("title") };
}

export default async function MyBookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("myBookings");

  return (
    <section className="border-t border-ink/10 py-16 dark:border-white/10">
      <div className="container">
        <div className="mx-auto mb-10 max-w-lg text-center">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{t("title")}</h1>
          <p className="mt-3 text-stone-500 dark:text-stone-400">{t("subtitle")}</p>
        </div>
        <MyBookingsSearch />
      </div>
    </section>
  );
}
