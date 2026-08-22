"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { addFileAction } from "../actions";

export function FileUpload({ studentId }: { studentId: string }) {
  const t = useTranslations("dashboard.files");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError(null);

    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${studentId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("files").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const result = await addFileAction({
      studentId,
      title,
      filePath: path,
      fileType: file.type || ext || "file",
    });

    setUploading(false);
    if (result.ok) {
      setTitle("");
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } else {
      setError(result.message ?? "Error");
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-dashed border-ink/15 p-4 dark:border-white/15">
      <div className="flex-1">
        <label className="mb-1.5 block text-xs font-medium text-stone-500 dark:text-stone-400">
          {t("fileTitle")}
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-ink/10 bg-white/70 px-3 py-2 text-sm outline-none focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-1.5 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {uploading ? <Loader2 className="animate-spin" size={15} /> : <UploadCloud size={15} />}
        {uploading ? t("uploading") : t("upload")}
      </button>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {error && <p className="w-full text-xs text-coral-dark">{error}</p>}
    </div>
  );
}
