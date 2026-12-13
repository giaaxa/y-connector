import type { Metadata } from "next";
import Link from "next/link";
import { NoteForm } from "@/components/portal/note-form";
import { requirePortalMember } from "@/lib/portal/auth";

export const metadata: Metadata = { title: "New meeting notes" };

export default async function NewNotePage() {
  await requirePortalMember();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  return (
    <div className="max-w-3xl">
      <Link href="/portal/notes" className="text-sm text-muted hover:text-ink">← Meeting notes</Link>
      <h1 className="mt-3 mb-8 text-4xl font-bold tracking-[-0.035em]">New meeting notes</h1>
      <NoteForm note={{ title: "", meetingDate: today, attendees: "", body: "" }} />
    </div>
  );
}
