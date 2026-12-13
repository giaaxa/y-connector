import { ArrowRight, FileText, ListTodo, NotebookPen } from "lucide-react";
import Link from "next/link";
import { ConfirmButton } from "@/components/portal/client";
import { ActionForm } from "@/components/ui/action-form";
import { Textarea } from "@/components/ui/form";
import { Avatar } from "@/components/ui/primitives";
import { RichText } from "@/components/ui/rich-text";
import { deletePortalUpdate, postPortalUpdate } from "@/lib/portal/actions";
import { portalMemberNames, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { formatDate, timeAgo } from "@/lib/utils";

export default async function PortalHome() {
  const me = await requirePortalMember();
  const db = portalAdmin();
  const [names, updates, notes, docs, tasks] = await Promise.all([
    portalMemberNames(),
    db.from("portal_updates").select("id, author_id, body, created_at").order("created_at", { ascending: false }).limit(50),
    db.from("portal_notes").select("id, title, meeting_date").order("meeting_date", { ascending: false }).limit(5),
    db.from("portal_documents").select("id, name, created_at").order("created_at", { ascending: false }).limit(5),
    db.from("portal_tasks").select("id, title, due_date, assignees").neq("status", "done").order("due_date", { ascending: true, nullsFirst: false }).limit(50),
  ]);
  const myTasks = (tasks.data ?? []).filter((t) => (t.assignees as string[]).includes(me.id)).slice(0, 5);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <section>
        <p className="eyebrow text-muted">Updates</p>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em]">Hi {me.name.split(" ")[0]}.</h1>
        <p className="mt-2 text-muted">Share progress, ask the team something, or flag what you&apos;re working on.</p>

        <div className="mt-8 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <ActionForm action={postPortalUpdate} submitLabel="Post update" pendingLabel="Posting…" replaceOnSuccess={false} className="space-y-3">
            <label htmlFor="u-body" className="sr-only">Your update</label>
            <Textarea id="u-body" name="body" rows={3} required maxLength={5000} placeholder="What's new? Use “- ” for bullet points." />
          </ActionForm>
        </div>

        <ol className="mt-8 space-y-4">
          {(updates.data ?? []).map((u) => {
            const author = names.get(u.author_id) ?? "Founder";
            return (
              <li key={u.id} className="rounded-3xl border border-line bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <Avatar name={author} size={34} />
                  <p className="text-sm">
                    <span className="font-semibold">{author}</span>
                    <span className="text-muted"> · <time dateTime={u.created_at} title={formatDate(u.created_at)}>{timeAgo(u.created_at)}</time></span>
                  </p>
                  {u.author_id === me.id && (
                    <form action={deletePortalUpdate} className="ml-auto">
                      <input type="hidden" name="id" value={u.id} />
                      <ConfirmButton message="Delete this update?" className="text-xs text-muted hover:text-bad">Delete</ConfirmButton>
                    </form>
                  )}
                </div>
                <RichText text={u.body} className="mt-3 text-[15px] leading-relaxed" />
              </li>
            );
          })}
          {!updates.data?.length && <li className="rounded-3xl border border-dashed border-line p-8 text-center text-sm text-muted">No updates yet. Post the first one.</li>}
        </ol>
      </section>

      <aside className="space-y-6 lg:pt-24">
        <SideList
          title="Your open tasks"
          icon={<ListTodo className="h-4 w-4" aria-hidden />}
          href="/portal/tasks"
          empty="Nothing assigned to you."
          items={myTasks.map((t) => ({ id: t.id, href: `/portal/tasks/${t.id}`, label: t.title, meta: t.due_date ? `Due ${formatDate(t.due_date)}` : "No due date" }))}
        />
        <SideList
          title="Latest meeting notes"
          icon={<NotebookPen className="h-4 w-4" aria-hidden />}
          href="/portal/notes"
          empty="No notes yet."
          items={(notes.data ?? []).map((n) => ({ id: n.id, href: `/portal/notes/${n.id}`, label: n.title, meta: formatDate(n.meeting_date) }))}
        />
        <SideList
          title="Recent documents"
          icon={<FileText className="h-4 w-4" aria-hidden />}
          href="/portal/documents"
          empty="No documents yet."
          items={(docs.data ?? []).map((d) => ({ id: d.id, href: `/portal/documents/${d.id}/download`, label: d.name, meta: timeAgo(d.created_at), prefetch: false }))}
        />
      </aside>
    </div>
  );
}

function SideList({ title, icon, href, empty, items }: { title: string; icon: React.ReactNode; href: string; empty: string; items: { id: string; href: string; label: string; meta: string; prefetch?: boolean }[] }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-5">
      <p className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</p>
      <ul className="mt-3 divide-y divide-line">
        {items.map((i) => (
          <li key={i.id}>
            <Link href={i.href} prefetch={i.prefetch} className="block py-2.5 hover:text-ink">
              <span className="block truncate text-sm font-medium">{i.label}</span>
              <span className="block text-xs text-muted">{i.meta}</span>
            </Link>
          </li>
        ))}
        {!items.length && <li className="py-2.5 text-sm text-muted">{empty}</li>}
      </ul>
      <Link href={href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline decoration-sun decoration-2 underline-offset-4">
        View all <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
