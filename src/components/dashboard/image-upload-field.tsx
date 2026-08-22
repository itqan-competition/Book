"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ImageUploadField({
  bucket,
  value,
  onChange,
  label,
}: {
  bucket: "site-assets" | "files";
  value: string | null;
  onChange: (url: string | null) => void;
  label: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onChange(data.publicUrl);
    setUploading(false);
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>

      {value ? (
        <div className="relative inline-block">
          <Image
            src={value}
            alt=""
            width={120}
            height={120}
            className="h-28 w-28 rounded-2xl border border-ink/10 object-cover dark:border-white/10"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute -end-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-28 w-28 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-ink/15 text-teal transition-colors hover:bg-teal/5 disabled:opacity-60 dark:border-white/15"
        >
          {uploading ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {error && <p className="mt-1 text-xs text-coral-dark">{error}</p>}
    </div>
  );
}
