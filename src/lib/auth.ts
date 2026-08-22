import { createClient } from "@/lib/supabase/server";

export interface AdminRow {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  role: "super_admin" | "admin";
  is_active: boolean;
}

export async function getCurrentAdmin(): Promise<AdminRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("admins")
    .select("*")
    .eq("auth_user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  return (data as AdminRow) ?? null;
}

export async function logAction(params: {
  adminId: string;
  action: "login" | "logout" | "create" | "update" | "delete" | "export" | "backup" | "restore";
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  await supabase.from("logs").insert({
    admin_id: params.adminId,
    action: params.action,
    entity_type: params.entityType ?? null,
    entity_id: params.entityId ?? null,
    details: params.details ?? null,
  });
}
