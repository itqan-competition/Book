"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentAdmin, logAction } from "@/lib/auth";

export type ActionResult = { ok: boolean; message?: string };

export async function toggleBlockAction(id: string, blocked: boolean): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("students").update({ is_blocked: blocked }).eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "student", entityId: id, details: { blocked } });
  revalidatePath("/dashboard/students");
  revalidatePath(`/dashboard/students/${id}`);
  return { ok: true };
}

const notesSchema = z.string().trim().max(2000);

export async function updateStudentNotesAction(id: string, notes: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const parsed = notesSchema.safeParse(notes);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase.from("students").update({ notes: parsed.data || null }).eq("id", id);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "update", entityType: "student", entityId: id, details: { notesUpdated: true } });
  revalidatePath(`/dashboard/students/${id}`);
  return { ok: true };
}

export async function addFileAction(input: {
  studentId: string;
  title: string;
  filePath: string;
  fileType: string;
}): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase.from("files").insert({
    student_id: input.studentId,
    title: input.title || null,
    file_url: input.filePath,
    file_type: input.fileType,
    uploaded_by_admin: true,
  });

  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "create", entityType: "file", entityId: input.studentId });
  revalidatePath(`/dashboard/students/${input.studentId}`);
  return { ok: true };
}

export async function deleteFileAction(fileId: string, studentId: string, filePath: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, message: "Unauthorized" };

  const supabase = await createClient();
  await supabase.storage.from("files").remove([filePath]);
  const { error } = await supabase.from("files").delete().eq("id", fileId);
  if (error) return { ok: false, message: error.message };

  await logAction({ adminId: admin.id, action: "delete", entityType: "file", entityId: fileId });
  revalidatePath(`/dashboard/students/${studentId}`);
  return { ok: true };
}

export async function getFileSignedUrlAction(filePath: string): Promise<{ url: string | null }> {
  const admin = await getCurrentAdmin();
  if (!admin) return { url: null };

  const supabase = await createClient();
  const { data } = await supabase.storage.from("files").createSignedUrl(filePath, 300);
  return { url: data?.signedUrl ?? null };
}
