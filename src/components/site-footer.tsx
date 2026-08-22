import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Ticket, MessageCircle, Send, Globe, Video } from "lucide-react";
import { getSettings } from "@/lib/public-data";

export async function SiteFooter() {
  const t = await getTranslations();
  const year = new Date().getFullYear();
  const settings = await getSettings();
  const links = settings.links;

  const linkItems = [
    { key: "whatsapp", url: links?.whatsapp, show: links?.show_whatsapp, icon: MessageCircle, label: t("dashboard.settings.whatsapp") },
    { key: "telegram", url: links?.telegram, show: links?.show_telegram, icon: Send, label: t("dashboard.settings.telegram") },
    { key: "google_meet", url: links?.google_meet, show: links?.show_google_meet, icon: Video, label: t("dashboard.settings.googleMeet") },
    { key: "zoom", url: links?.zoom, show: links?.show_zoom, icon: Video, label: t("dashboard.settings.zoom") },
    { key: "website", url: links?.website, show: links?.show_website, icon: Globe, label: t("dashboard.settings.website") },
  ].filter((l) => l.show && l.url);

  return (
    <footer className="border-t border-ink/10 bg-paper dark:border-white/10 dark:bg-night">
      <div className="container grid gap-10 py-14 sm:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2 font-display text-xl font-bold text-teal">
            <span className="flex h-8 w-8 -rotate-6 items-center justify-center rounded-lg bg-teal text-white">
              <Ticket size={16} />
            </span>
            {t("meta.siteTitle")}
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            {t("meta.siteDescription")}
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-display text-sm font-semibold text-teal">
            {t("footer.quickLinks")}
          </h3>
          <ul className="space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/booking" className="hover:text-teal">{t("nav.booking")}</Link></li>
            <li><Link href="/my-bookings" className="hover:text-teal">{t("nav.myBookings")}</Link></li>
            <li><Link href="/waiting-list" className="hover:text-teal">{t("nav.waitingList")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-display text-sm font-semibold text-teal">
            {t("footer.followUs")}
          </h3>
          {linkItems.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">{t("sections.contact")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {linkItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-teal transition-colors hover:bg-teal/10 dark:border-white/10"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-ink/10 py-5 text-center text-xs text-stone-400 dark:border-white/10">
        © {year} {t("meta.siteTitle")} — {t("footer.rights")}
      </div>
    </footer>
  );
}
