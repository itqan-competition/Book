"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { ImageUploadField } from "@/components/dashboard/image-upload-field";
import { saveSettingsAction } from "./actions";
import type { SettingsValue } from "@/lib/supabase/types";

type Tab = "teacher" | "booking" | "links" | "theme";

export function SettingsEditor({ settings }: { settings: Partial<SettingsValue> }) {
  const t = useTranslations("dashboard.settings");
  const [tab, setTab] = useState<Tab>("teacher");

  const [teacher, setTeacher] = useState<SettingsValue["teacher"]>(
    settings.teacher ?? {
      name_ar: "",
      name_en: "",
      bio_ar: "",
      bio_en: "",
      photo_url: null,
      logo_url: null,
    }
  );
  const [booking, setBooking] = useState<SettingsValue["booking"]>(
    settings.booking ?? {
      is_open: true,
      slot_duration_minutes: 30,
      closed_message_ar: "",
      closed_message_en: "",
    }
  );
  const [links, setLinks] = useState<SettingsValue["links"]>(
    settings.links ?? {
      google_meet: "",
      zoom: "",
      whatsapp: "",
      telegram: "",
      website: "",
      show_google_meet: true,
      show_zoom: true,
      show_whatsapp: true,
      show_telegram: false,
      show_website: false,
    }
  );
  const [theme, setTheme] = useState<SettingsValue["theme"]>(
    settings.theme ?? { primary_color: "#0E5C56", accent_color: "#E8623D", default_locale: "ar" }
  );

  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState<Tab | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const value = tab === "teacher" ? teacher : tab === "booking" ? booking : tab === "links" ? links : theme;
      const result = await saveSettingsAction(tab, value);
      if (result.status === "success") setSaved(tab);
      else setError(result.message ?? "Error");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["teacher", "booking", "links", "theme"] as const).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => {
              setTab(tabKey);
              setSaved(null);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === tabKey ? "bg-teal text-white shadow-premium" : "border border-ink/10 text-stone-600 dark:border-white/10 dark:text-stone-300"
            }`}
          >
            {t(`tab${tabKey.charAt(0).toUpperCase()}${tabKey.slice(1)}` as "tabTeacher" | "tabBooking" | "tabLinks" | "tabTheme")}
          </button>
        ))}
      </div>

      <div className="ticket-card max-w-2xl space-y-5 p-6">
        {tab === "teacher" && (
          <>
            <div className="flex flex-wrap gap-6">
              <ImageUploadField
                bucket="site-assets"
                value={teacher.photo_url}
                onChange={(url) => setTeacher({ ...teacher, photo_url: url })}
                label={t("photo")}
              />
              <ImageUploadField
                bucket="site-assets"
                value={teacher.logo_url}
                onChange={(url) => setTeacher({ ...teacher, logo_url: url })}
                label={t("logo")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">{t("nameAr")}</label>
                <input
                  value={teacher.name_ar}
                  onChange={(e) => setTeacher({ ...teacher, name_ar: e.target.value })}
                  className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">{t("nameEn")}</label>
                <input
                  value={teacher.name_en}
                  onChange={(e) => setTeacher({ ...teacher, name_en: e.target.value })}
                  className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("bioAr")}</label>
              <textarea
                rows={3}
                value={teacher.bio_ar}
                onChange={(e) => setTeacher({ ...teacher, bio_ar: e.target.value })}
                className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("bioEn")}</label>
              <textarea
                rows={3}
                value={teacher.bio_en}
                onChange={(e) => setTeacher({ ...teacher, bio_en: e.target.value })}
                className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
              />
            </div>
          </>
        )}

        {tab === "booking" && (
          <>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={booking.is_open}
                onChange={(e) => setBooking({ ...booking, is_open: e.target.checked })}
                className="h-4 w-4 accent-teal"
              />
              {t("isOpen")}
            </label>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("slotDuration")}</label>
              <input
                type="number"
                min={5}
                max={240}
                value={booking.slot_duration_minutes}
                onChange={(e) => setBooking({ ...booking, slot_duration_minutes: Number(e.target.value) })}
                className="w-full max-w-[160px] rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("closedMessageAr")}</label>
              <textarea
                rows={2}
                value={booking.closed_message_ar}
                onChange={(e) => setBooking({ ...booking, closed_message_ar: e.target.value })}
                className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("closedMessageEn")}</label>
              <textarea
                rows={2}
                value={booking.closed_message_en}
                onChange={(e) => setBooking({ ...booking, closed_message_en: e.target.value })}
                className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
              />
            </div>
          </>
        )}

        {tab === "links" && (
          <>
            {(
              [
                ["google_meet", "googleMeet", "show_google_meet"],
                ["zoom", "zoom", "show_zoom"],
                ["whatsapp", "whatsapp", "show_whatsapp"],
                ["telegram", "telegram", "show_telegram"],
                ["website", "website", "show_website"],
              ] as const
            ).map(([field, labelKey, showField]) => (
              <div key={field} className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-medium">{t(labelKey)}</label>
                  <input
                    dir="ltr"
                    value={links[field]}
                    onChange={(e) => setLinks({ ...links, [field]: e.target.value })}
                    className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
                  />
                </div>
                <label className="mb-2.5 flex items-center gap-1.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={links[showField]}
                    onChange={(e) => setLinks({ ...links, [showField]: e.target.checked })}
                    className="h-4 w-4 accent-teal"
                  />
                  {t("show")}
                </label>
              </div>
            ))}
          </>
        )}

        {tab === "theme" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("primaryColor")}</label>
              <input
                type="color"
                value={theme.primary_color}
                onChange={(e) => setTheme({ ...theme, primary_color: e.target.value })}
                className="h-11 w-full rounded-xl border border-ink/10 bg-transparent dark:border-white/10"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("accentColor")}</label>
              <input
                type="color"
                value={theme.accent_color}
                onChange={(e) => setTheme({ ...theme, accent_color: e.target.value })}
                className="h-11 w-full rounded-xl border border-ink/10 bg-transparent dark:border-white/10"
              />
            </div>
          </div>
        )}

        {error && <p className="text-sm text-coral-dark">{error}</p>}
        {saved === tab && <p className="text-sm font-medium text-teal">{t("saveSuccess")}</p>}

        <button
          type="button"
          onClick={handleSave}
          disabled={pending}
          className="flex items-center gap-2 rounded-full bg-teal px-6 py-2.5 text-sm font-semibold text-white shadow-premium disabled:opacity-60"
        >
          {pending && <Loader2 className="animate-spin" size={15} />}
          {t("save")}
        </button>
      </div>
    </div>
  );
}
