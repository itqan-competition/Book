import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { getSettings } from "@/lib/public-data";
import { BookingFlow } from "./booking-flow";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "booking" });
  return { title: t("title") };
}

export default async function BookingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("booking");
  const settings = await getSettings();
  const bookingOpen = settings.booking?.is_open ?? true;

  return (
    <section className="border-t border-ink/10 bg-hero-glow py-16 dark:border-white/10">
      <div className="container">
        <h1 className="mb-10 text-center font-display text-3xl font-bold sm:text-4xl">
          {t("title")}
        </h1>
        <BookingFlow bookingOpen={bookingOpen} />
      </div>
    </section>
  );
}
