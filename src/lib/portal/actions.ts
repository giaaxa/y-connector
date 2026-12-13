"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/actions/types";
import { str } from "@/lib/utils";
import { getPortalMember } from "./auth";
import { isPortalConfigured, PORTAL_BUCKET, PORTAL_MAX_FILE_BYTES } from "./config";
import { portalAdmin, portalAuthClient } from "./supabase";

/* ───────────── Sign in / out ───────────── */

export async function portalSignIn(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!isPortalConfigured) return { message: "The portal isn't connected yet." };
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { message: "Enter your email and password." };

  const auth = await portalAuthClient();
  const { data, error } = await auth.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { message: "That email and password don't match a founder account." };

  const { data: row } = await portalAdmin().from("portal_members").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!row) {
    await auth.auth.signOut();
    return { message: "This account doesn't have access to the founders' portal." };
  }
  redirect("/portal");
}

export async function portalSignOut() {
  if (isPortalConfigured) await (await portalAuthClient()).auth.signOut();
  redirect("/portal/login");
}

/* ───────────── Updates ───────────── */

export async function postPortalUpdate(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getPortalMember();
  if (!me) return { message: "Please sign in again." };
  const body = str(fd, "body", 5000);
  if (!body) return { message: "Write an update first." };
  const { error } = await portalAdmin().from("portal_updates").insert({ author_id: me.id, body });
  if (error) return { message: "Couldn't post that update. Please try again." };
  revalidatePath("/portal");
  return { ok: true, message: "Update posted." };
}

export async function deletePortalUpdate(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  await portalAdmin().from("portal_updates").delete().eq("id", String(fd.get("id"))).eq("author_id", me.id);
  revalidatePath("/portal");
}

/* ───────────── Meeting notes ───────────── */

export async function savePortalNote(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getPortalMember();
  if (!me) return { message: "Please sign in again." };
  const id = str(fd, "id", 64);
  const title = str(fd, "title", 200);
  const meetingDate = str(fd, "meetingDate", 10);
  const attendees = str(fd, "attendees", 500);
  const body = str(fd, "body", 50000);
  if (!title) return { message: "Give the notes a title.", errors: { title: "Required" } };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meetingDate)) return { message: "Choose the meeting date.", errors: { meetingDate: "Required" } };

  const db = portalAdmin();
  let noteId = id;
  if (id) {
    const { error } = await db
      .from("portal_notes")
      .update({ title, meeting_date: meetingDate, attendees, body, updated_at: new Date().toISOString(), updated_by: me.id })
      .eq("id", id);
    if (error) return { message: "Couldn't save the notes. Please try again." };
  } else {
    const { data, error } = await db
      .from("portal_notes")
      .insert({ author_id: me.id, title, meeting_date: meetingDate, attendees, body })
      .select("id")
      .single();
    if (error || !data) return { message: "Couldn't save the notes. Please try again." };
    noteId = data.id;
  }
  revalidatePath("/portal", "layout");
  redirect(`/portal/notes/${noteId}`);
}

export async function deletePortalNote(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  await portalAdmin().from("portal_notes").delete().eq("id", String(fd.get("id"))).eq("author_id", me.id);
  revalidatePath("/portal", "layout");
  redirect("/portal/notes");
}

/* ───────────── Documents ───────────── */

function safeFileName(name: string) {
  const cleaned = name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(-120);
  return cleaned || "file";
}

/** Step 1: get a one-off signed URL so the browser uploads straight to private storage. */
export async function createPortalUpload(input: { name: string; size: number }): Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }> {
  const me = await getPortalMember();
  if (!me) return { ok: false, message: "Please sign in again." };
  if (!input.name || !Number.isFinite(input.size) || input.size <= 0) return { ok: false, message: "That file looks empty." };
  if (input.size > PORTAL_MAX_FILE_BYTES) return { ok: false, message: "Files can be up to 50 MB." };
  const path = `${crypto.randomUUID()}/${safeFileName(input.name)}`;
  const { data, error } = await portalAdmin().storage.from(PORTAL_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { ok: false, message: "Couldn't start the upload. Please try again." };
  return { ok: true, path: data.path, token: data.token };
}

/** Step 2: after the browser upload, record it (using the size/type storage actually saw). */
export async function finalizePortalUpload(input: { path: string; name: string; description: string }): Promise<{ ok: boolean; message: string }> {
  const me = await getPortalMember();
  if (!me) return { ok: false, message: "Please sign in again." };
  const [folder, file] = input.path.split("/");
  if (!folder || !file || input.path.split("/").length !== 2) return { ok: false, message: "Upload not found." };

  const db = portalAdmin();
  const { data: listed } = await db.storage.from(PORTAL_BUCKET).list(folder, { limit: 2 });
  const obj = listed?.find((o) => o.name === file);
  if (!obj) return { ok: false, message: "The upload didn't finish. Please try again." };

  const meta = (obj.metadata ?? {}) as { size?: number; mimetype?: string };
  const { error } = await db.from("portal_documents").insert({
    uploader_id: me.id,
    name: input.name.slice(0, 200) || file,
    description: input.description.slice(0, 500),
    storage_path: input.path,
    size_bytes: meta.size ?? 0,
    mime_type: meta.mimetype ?? "application/octet-stream",
  });
  if (error) return { ok: false, message: "Uploaded, but couldn't save the details. Please try again." };
  revalidatePath("/portal", "layout");
  return { ok: true, message: "Uploaded." };
}

export async function deletePortalDocument(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  const db = portalAdmin();
  const { data: doc } = await db
    .from("portal_documents")
    .select("id, storage_path")
    .eq("id", String(fd.get("id")))
    .eq("uploader_id", me.id)
    .maybeSingle();
  if (doc) {
    await db.storage.from(PORTAL_BUCKET).remove([doc.storage_path]);
    await db.from("portal_documents").delete().eq("id", doc.id);
  }
  revalidatePath("/portal", "layout");
}

/* ───────────── To-do list & timeline ───────────── */

const TASK_STATUSES = ["todo", "doing", "done"] as const;
type TaskStatus = (typeof TASK_STATUSES)[number];

async function validAssignees(fd: FormData) {
  const wanted = fd.getAll("assignees").map(String);
  if (!wanted.length) return [];
  const { data } = await portalAdmin().from("portal_members").select("user_id").in("user_id", wanted);
  return (data ?? []).map((r) => r.user_id as string);
}

function readDue(fd: FormData): string | null | "invalid" {
  const due = str(fd, "dueDate", 10);
  if (!due) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "invalid";
}

export async function createPortalTask(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getPortalMember();
  if (!me) return { message: "Please sign in again." };
  const title = str(fd, "title", 200);
  const due = readDue(fd);
  if (!title) return { message: "Give the task a name." };
  if (due === "invalid") return { message: "That date doesn't look right." };
  const { error } = await portalAdmin().from("portal_tasks").insert({
    title,
    details: str(fd, "details", 5000),
    due_date: due,
    assignees: await validAssignees(fd),
    created_by: me.id,
    updated_by: me.id,
  });
  if (error) return { message: "Couldn't add that task. Please try again." };
  revalidatePath("/portal", "layout");
  return { ok: true, message: `Added “${title}”.` };
}

export async function updatePortalTask(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getPortalMember();
  if (!me) return { message: "Please sign in again." };
  const id = str(fd, "id", 64);
  const title = str(fd, "title", 200);
  const due = readDue(fd);
  if (!title) return { message: "Give the task a name." };
  if (due === "invalid") return { message: "That date doesn't look right." };
  const { error } = await portalAdmin()
    .from("portal_tasks")
    .update({ title, details: str(fd, "details", 5000), due_date: due, assignees: await validAssignees(fd), updated_at: new Date().toISOString(), updated_by: me.id })
    .eq("id", id);
  if (error) return { message: "Couldn't save the task. Please try again." };
  revalidatePath("/portal", "layout");
  return { ok: true, message: "Saved." };
}

/** Change status. Marking done (or reopening) can carry an optional comment. */
export async function setPortalTaskStatus(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  const id = str(fd, "id", 64);
  const status = str(fd, "status", 10) as TaskStatus;
  if (!TASK_STATUSES.includes(status)) return;
  const db = portalAdmin();
  const { data: task } = await db.from("portal_tasks").select("status").eq("id", id).maybeSingle();
  if (!task) return;
  const now = new Date().toISOString();
  await db
    .from("portal_tasks")
    .update({
      status,
      updated_at: now,
      updated_by: me.id,
      completed_at: status === "done" ? now : null,
      completed_by: status === "done" ? me.id : null,
    })
    .eq("id", id);
  const note = str(fd, "comment", 5000);
  if (status === "done" && task.status !== "done") {
    await db.from("portal_task_comments").insert({ task_id: id, author_id: me.id, kind: "completed", body: note || "Marked as done." });
  } else if (task.status === "done" && status !== "done") {
    await db.from("portal_task_comments").insert({ task_id: id, author_id: me.id, kind: "reopened", body: note || "Reopened." });
  }
  revalidatePath("/portal", "layout");
}

export async function addPortalTaskComment(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await getPortalMember();
  if (!me) return { message: "Please sign in again." };
  const body = str(fd, "body", 5000);
  if (!body) return { message: "Write a comment first." };
  const { error } = await portalAdmin().from("portal_task_comments").insert({ task_id: str(fd, "id", 64), author_id: me.id, body });
  if (error) return { message: "Couldn't post that comment. Please try again." };
  revalidatePath("/portal", "layout");
  return { ok: true, message: "Comment added." };
}

export async function deletePortalTaskComment(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  await portalAdmin().from("portal_task_comments").delete().eq("id", str(fd, "commentId", 64)).eq("author_id", me.id);
  revalidatePath("/portal", "layout");
}

export async function deletePortalTask(fd: FormData) {
  const me = await getPortalMember();
  if (!me) redirect("/portal/login");
  await portalAdmin().from("portal_tasks").delete().eq("id", str(fd, "id", 64));
  revalidatePath("/portal", "layout");
  redirect("/portal/tasks");
}
