import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/routing";
import { getSettings } from "@/lib/public-data";
import { UserCheck } from "lucide-react";
import Image from "next/image";
import { HeroTicket } from "./hero-ticket";
import { HowItWorks } from "./how-it-works";
import { Link } from "@/i18n/navigation";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations();
  const settings = await getSettings();
  const teacher = settings.teacher;
  const teacherName = locale === "ar" ? teacher?.name_ar : teacher?.name_en;
  const teacherBio = locale === "ar" ? teacher?.bio_ar : teacher?.bio_en;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow py-20 sm:py-28">
        <div className="container relative grid items-center gap-16 lg:grid-cols-2">
          <div className="text-center lg:text-start">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-4 py-1.5 text-sm font-medium text-teal">
              {t("hero.eyebrow")}
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.15] sm:text-5xl lg:text-6xl">
              {t("hero.title")}
            </h1>
            <p className="mx-auto mt-6 max-w-md text-lg text-stone-600 dark:text-stone-300 lg:mx-0">
              {t("hero.subtitle")}
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Link
                href="/booking"
                className="rounded-full bg-coral px-8 py-3.5 text-base font-semibold text-white shadow-stamp transition-transform hover:scale-105"
              >
                {t("hero.cta")}
              </Link>
              <Link
                href="/my-bookings"
                className="rounded-full border border-ink/15 px-8 py-3.5 text-base font-medium text-ink transition-colors hover:bg-white dark:border-white/15 dark:text-paper dark:hover:bg-white/5"
              >
                {t("hero.ctaSecondary")}
              </Link>
            </div>
          </div>

          <HeroTicket />
        </div>
      </section>

      {/* About teacher */}
      {teacherName && (
        <section className="border-t border-ink/10 py-20 dark:border-white/10">
          <div className="container">
            <div className="ticket-card mx-auto flex max-w-3xl flex-col items-center gap-6 p-10 text-center sm:flex-row sm:text-start">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal/10">
                {teacher?.photo_url ? (
                  <Image
                    src={teacher.photo_url}
                    alt={teacherName}
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserCheck className="text-teal/50" size={36} />
                )}
              </div>
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-coral">
                  {t("sections.aboutTeacher")}
                </span>
                <h2 className="mb-2 font-display text-2xl font-bold text-teal">{teacherName}</h2>
                <p className="text-stone-600 dark:text-stone-300">{teacherBio}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <HowItWorks />
    </>
  );
}
