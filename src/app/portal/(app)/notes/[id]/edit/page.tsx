import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteForm } from "@/components/portal/note-form";
import { requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";

export const metadata: Metadata = { title: "Edit meeting notes" };

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePortalMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: n } = await portalAdmin().from("portal_notes").select("id, title, meeting_date, attendees, body").eq("id", id).maybeSingle();
  if (!n) notFound();
  return (
    <div className="max-w-3xl">
      <Link href={`/portal/notes/${n.id}`} className="text-sm text-muted hover:text-ink">← Back to notes</Link>
      <h1 className="mt-3 mb-8 text-4xl font-bold tracking-[-0.035em]">Edit meeting notes</h1>
      <NoteForm note={{ id: n.id, title: n.title, meetingDate: n.meeting_date, attendees: n.attendees, body: n.body }} />
    </div>
  );
}
