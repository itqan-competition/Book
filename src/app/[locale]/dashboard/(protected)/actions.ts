"use server";

import { redirect } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export async function signOut(locale: string) {
  const admin = await getCurrentAdmin();
  if (admin) {
    await logAction({ adminId: admin.id, action: "logout", entityType: "admin", entityId: admin.id });
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: "/dashboard/login", locale });
}
