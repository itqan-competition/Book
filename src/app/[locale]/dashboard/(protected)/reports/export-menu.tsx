"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Download, Loader2, ChevronDown } from "lucide-react";
import { getBookingsForExport } from "./export-actions";
import { exportToCsv, exportToExcel, exportToPdf, type ExportLabels } from "./export-utils";

type Format = "pdf" | "excel" | "csv";

export function ExportMenu() {
  const t = useTranslations("dashboard.bookings");
  const te = useTranslations("dashboard.exports");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [activeFormat, setActiveFormat] = useState<Format | null>(null);

  const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].map((k) =>
    tc(k as "sunday")
  );

  const labels: ExportLabels = {
    number: t("number"),
    name: t("name"),
    phone: t("phone"),
    day: t("day"),
    time: t("time"),
    lessonType: t("lessonType"),
    status: t("status"),
    title: t("title"),
    dayNames,
    statusMap: { confirmed: t("statusConfirmed"), cancelled: t("statusCancelled") },
  };

  function runExport(format: Format) {
    setOpen(false);
    setActiveFormat(format);
    startTransition(async () => {
      const items = await getBookingsForExport();
      if (items.length === 0) {
        alert(te("noData"));
        setActiveFormat(null);
        return;
      }
      if (format === "excel") await exportToExcel(items, labels);
      else if (format === "csv") await exportToCsv(items, labels);
      else await exportToPdf(items, labels);
      setActiveFormat(null);
    });
  }

  const formats: { key: Format; label: string }[] = [
    { key: "pdf", label: te("formatPdf") },
    { key: "excel", label: te("formatExcel") },
    { key: "csv", label: te("formatCsv") },
  ];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2 text-sm font-medium hover:bg-teal/5 dark:border-white/10"
      >
        {pending ? <Loader2 className="animate-spin" size={15} /> : <Download size={15} />}
        {te("export")}
        <ChevronDown size={14} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute end-0 z-20 mt-2 w-44 rounded-xl border border-ink/10 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-night-card">
            {formats.map((format) => (
              <button
                key={format.key}
                type="button"
                disabled={pending}
                onClick={() => runExport(format.key)}
                className="flex w-full items-center justify-center rounded-lg px-3 py-2 text-sm font-medium hover:bg-teal/5 disabled:opacity-40"
              >
                {activeFormat === format.key ? <Loader2 className="animate-spin" size={14} /> : format.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
