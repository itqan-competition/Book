"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Lock, Mail } from "lucide-react";

export function LoginForm() {
  const t = useTranslations("dashboard.login");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError || !data.user) {
      setError(t("invalidCredentials"));
      setPending(false);
      return;
    }

    const { data: admin } = await supabase
      .from("admins")
      .select("id, is_active")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();

    if (!admin || !admin.is_active) {
      await supabase.auth.signOut();
      setError(t("notAdmin"));
      setPending(false);
      return;
    }

    await supabase.from("logs").insert({ admin_id: admin.id, action: "login", entity_type: "admin", entity_id: admin.id });

    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
          <Mail size={14} /> {t("email")}
        </label>
        <input
          id="email"
          type="email"
          required
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
          <Lock size={14} /> {t("password")}
        </label>
        <input
          id="password"
          type="password"
          required
          dir="ltr"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-white/70 px-4 py-2.5 outline-none transition-colors focus:border-teal dark:border-white/10 dark:bg-white/5"
        />
      </div>

      {error && <p className="text-sm text-coral-dark">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white shadow-premium transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {pending && <Loader2 className="animate-spin" size={16} />}
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
