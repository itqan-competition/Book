"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export type ActionResult = { ok: boolean; message?: string };

export async function createBackupAction(): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();

  const [appointments, bookings, students, waitingList, settings] = await Promise.all([
    supabase.from("appointments").select("*"),
    supabase.from("bookings").select("*"),
    supabase.from("students").select("*"),
    supabase.from("waiting_list").select("*"),
    supabase.from("settings").select("*"),
  ]);

  const snapshot = {
    created_at: new Date().toISOString(),
    appointments: appointments.data ?? [],
    bookings: bookings.data ?? [],
    students: students.data ?? [],
    waiting_list: waitingList.data ?? [],
    settings: settings.data ?? [],
  };

  const json = JSON.stringify(snapshot, null, 2);
  const bytes = new TextEncoder().encode(json);
  const fileName = `backup-${Date.now()}.json`;

  const { error: uploadError } = await supabase.storage.from("backups").upload(fileName, bytes, {
    contentType: "application/json",
    upsert: false,
  });
  if (uploadError) return { ok: false, message: uploadError.message };

  const { error: insertError } = await supabase.from("backups").insert({
    file_path: fileName,
    file_size_bytes: bytes.byteLength,
    created_by: admin.id,
    status: "completed",
  });
  if (insertError) return { ok: false, message: insertError.message };

  await logAction({ adminId: admin.id, action: "backup", entityType: "backup", entityId: fileName });
  revalidatePath("/dashboard/backups");
  return { ok: true };
}

export async function getBackupDownloadUrlAction(filePath: string): Promise<{ url: string | null; message?: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) return { url: null, message: "Unauthorized" };

  const supabase = await createClient();
  const { data, error } = await supabase.storage.from("backups").createSignedUrl(filePath, 120);
  if (error || !data) return { url: null, message: error?.message };
  return { url: data.signedUrl };
}

export async function deleteBackupAction(id: string, filePath: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  await supabase.storage.from("backups").remove([filePath]);
  const { error } = await supabase.from("backups").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "delete", entityType: "backup", entityId: id });
  revalidatePath("/dashboard/backups");
  return { ok: true };
}

interface BackupSnapshot {
  appointments: Record<string, unknown>[];
  bookings: Record<string, unknown>[];
  students: Record<string, unknown>[];
  waiting_list: Record<string, unknown>[];
  settings: Record<string, unknown>[];
}

export async function restoreBackupAction(filePath: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();

  const { data: fileData, error: downloadError } = await supabase.storage.from("backups").download(filePath);
  if (downloadError || !fileData) return { ok: false, message: downloadError?.message };

  let snapshot: BackupSnapshot;
  try {
    const text = await fileData.text();
    snapshot = JSON.parse(text);
  } catch {
    return { ok: false, message: "Invalid backup file" };
  }

  // Restore order matters: students first (bookings/appointments reference them),
  // then appointments, then bookings (references both), then waiting_list, then settings.
  const results = await Promise.all([
    snapshot.students?.length ? supabase.from("students").upsert(snapshot.students, { onConflict: "id" }) : Promise.resolve({ error: null }),
    snapshot.appointments?.length
      ? supabase.from("appointments").upsert(snapshot.appointments, { onConflict: "id" })
      : Promise.resolve({ error: null }),
    snapshot.waiting_list?.length
      ? supabase.from("waiting_list").upsert(snapshot.waiting_list, { onConflict: "id" })
      : Promise.resolve({ error: null }),
    snapshot.settings?.length
      ? supabase.from("settings").upsert(snapshot.settings, { onConflict: "key" })
      : Promise.resolve({ error: null }),
  ]);

  const firstError = results.find((r) => r.error)?.error;
  if (firstError) return { ok: false, message: firstError.message };

  // Bookings restored after appointments/students exist to satisfy foreign keys
  if (snapshot.bookings?.length) {
    const { error: bookingsError } = await supabase.from("bookings").upsert(snapshot.bookings, { onConflict: "id" });
    if (bookingsError) return { ok: false, message: bookingsError.message };
  }

  await supabase.rpc("admin_fix_booking_sequence");

  await logAction({ adminId: admin.id, action: "restore", entityType: "backup", entityId: filePath });

  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/dashboard");
  return { ok: true };
}
