import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { portalMemberNames, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Meeting notes" };

export default async function NotesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePortalMember();
  const { q } = await searchParams;
  const term = q?.trim().slice(0, 100) ?? "";
  let query = portalAdmin().from("portal_notes").select("id, title, meeting_date, attendees, author_id, body").order("meeting_date", { ascending: false }).order("created_at", { ascending: false });
  if (term) {
    const like = `%${term.replace(/[%_,()]/g, " ")}%`;
    query = query.or(`title.ilike.${like},body.ilike.${like},attendees.ilike.${like}`);
  }
  const [{ data: notes }, names] = await Promise.all([query, portalMemberNames()]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-muted">Meeting notes</p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em]">Notes &amp; decisions</h1>
        </div>
        <ButtonLink href="/portal/notes/new"><Plus className="h-4 w-4" /> New notes</ButtonLink>
      </div>

      <form className="mt-8">
        <input name="q" defaultValue={term} placeholder="Search notes" aria-label="Search notes" className="h-11 w-full max-w-sm rounded-full border border-line bg-white px-4 text-sm" />
      </form>

      <ol className="mt-6 border-b border-line">
        {(notes ?? []).map((n) => (
          <li key={n.id} className="border-t border-line">
            <Link href={`/portal/notes/${n.id}`} className="group grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <span className="font-mono text-sm text-muted">{formatDate(n.meeting_date)}</span>
              <span>
                <span className="block text-lg font-semibold tracking-tight group-hover:underline">{n.title}</span>
                <span className="mt-0.5 block text-sm text-muted">
                  By {names.get(n.author_id) ?? "Founder"}{n.attendees && ` · ${n.attendees}`}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {!notes?.length && (
          <li className="border-t border-line py-10 text-center text-sm text-muted">
            {term ? "No notes match that search." : "No meeting notes yet."}
          </li>
        )}
      </ol>
    </div>
  );
}
