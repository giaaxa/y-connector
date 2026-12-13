import { Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/portal/client";
import { ButtonLink } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { deletePortalNote } from "@/lib/portal/actions";
import { portalMemberNames, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Meeting notes" };

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePortalMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data: n }, names] = await Promise.all([
    portalAdmin().from("portal_notes").select("*").eq("id", id).maybeSingle(),
    portalMemberNames(),
  ]);
  if (!n) notFound();

  return (
    <article className="max-w-3xl">
      <Link href="/portal/notes" className="text-sm text-muted hover:text-ink">← Meeting notes</Link>
      <p className="mt-6 font-mono text-sm text-muted">{formatDate(n.meeting_date)}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em] text-balance">{n.title}</h1>
      <dl className="mt-5 grid gap-1 text-sm sm:grid-cols-[7rem_1fr]">
        <dt className="text-muted">Written by</dt>
        <dd>{names.get(n.author_id) ?? "Founder"}</dd>
        {n.attendees && (<><dt className="text-muted">Attendees</dt><dd>{n.attendees}</dd></>)}
        {n.updated_by && n.updated_at !== n.created_at && (
          <><dt className="text-muted">Last edited</dt><dd>{timeAgo(n.updated_at)} by {names.get(n.updated_by) ?? "a founder"}</dd></>
        )}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/portal/notes/${n.id}/edit`} variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" /> Edit</ButtonLink>
        {n.author_id === me.id && (
          <form action={deletePortalNote}>
            <input type="hidden" name="id" value={n.id} />
            <ConfirmButton message="Delete these meeting notes for everyone?" className="h-9 rounded-full px-4 text-sm text-muted hover:bg-fog hover:text-bad">Delete</ConfirmButton>
          </form>
        )}
      </div>
      <div className="mt-8 rounded-3xl border border-line bg-white p-6 sm:p-10">
        {n.body ? <RichText text={n.body} className="space-y-4 leading-relaxed" /> : <p className="text-muted">No notes written yet.</p>}
      </div>
    </article>
  );
}
