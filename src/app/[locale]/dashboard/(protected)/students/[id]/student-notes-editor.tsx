"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { updateStudentNotesAction } from "../actions";

export function StudentNotesEditor({ id, initialNotes }: { id: string; initialNotes: string }) {
  const t = useTranslations("dashboard.students");
  const [notes, setNotes] = useState(initialNotes);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(false);
    startTransition(async () => {
      const result = await updateStudentNotesAction(id, notes);
      if (result.ok) setSaved(true);
      else alert(result.message ?? "Error");
    });
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{t("notes")}</label>
      <textarea
        rows={4}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={pending}
          className="flex items-center gap-1.5 rounded-full bg-teal px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          {pending && <Loader2 className="animate-spin" size={13} />}
          {t("saveNotes")}
        </button>
        {saved && <span className="text-xs font-medium text-teal">{t("saveSuccess")}</span>}
      </div>
    </div>
  );
}
