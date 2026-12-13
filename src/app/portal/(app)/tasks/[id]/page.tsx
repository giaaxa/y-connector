import { CheckCircle2, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/portal/client";
import { Assignees, DueLabel, STATUS_LABEL, TaskForm, type Task } from "@/components/portal/tasks";
import { ActionForm } from "@/components/ui/action-form";
import { buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { Avatar } from "@/components/ui/primitives";
import { RichText } from "@/components/ui/rich-text";
import { addPortalTaskComment, deletePortalTask, deletePortalTaskComment, setPortalTaskStatus } from "@/lib/portal/actions";
import { portalMembers, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { cn, formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Task" };

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePortalMember();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = portalAdmin();
  const [{ data }, { data: comments }, members] = await Promise.all([
    db.from("portal_tasks").select("*").eq("id", id).maybeSingle(),
    db.from("portal_task_comments").select("*").eq("task_id", id).order("created_at"),
    portalMembers(),
  ]);
  if (!data) notFound();
  const task = data as Task;
  const names = new Map(members.map((m) => [m.id, m.name]));
  const done = task.status === "done";
  const who = (uid: string | null) => (uid && names.get(uid)) || "A founder";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <article>
        <Link href="/portal/tasks" className="text-sm text-muted hover:text-ink">← To-do</Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", done ? "bg-[#eef8f2] text-ok" : task.status === "doing" ? "bg-sun-soft" : "bg-fog")}>
            {STATUS_LABEL[task.status]}
          </span>
          <DueLabel due={task.due_date} done={done} />
        </div>
        <h1 className={cn("mt-3 text-4xl font-bold tracking-[-0.035em] text-balance", done && "text-muted line-through decoration-2")}>{task.title}</h1>
        <div className="mt-4"><Assignees ids={task.assignees} names={names} /></div>
        {task.details && <RichText text={task.details} className="mt-6 max-w-2xl space-y-3 leading-relaxed text-ink-soft" />}
        <p className="mt-6 text-xs text-muted">
          Added by {who(task.created_by)} on {formatDate(task.created_at)}
          {task.updated_by && task.updated_at !== task.created_at && ` · last changed ${timeAgo(task.updated_at)} by ${who(task.updated_by)}`}
        </p>

        {/* Status */}
        <div className="mt-8 rounded-3xl border border-line bg-white p-6">
          {done ? (
            <form action={setPortalTaskStatus} className="flex flex-wrap items-center justify-between gap-3">
              <input type="hidden" name="id" value={task.id} />
              <input type="hidden" name="status" value="todo" />
              <p className="flex items-center gap-2 text-sm text-ok">
                <CheckCircle2 className="h-4 w-4" /> Done{task.completed_by && ` by ${who(task.completed_by)}`}{task.completed_at && `, ${timeAgo(task.completed_at)}`}
              </p>
              <button type="submit" className={buttonClass("outline", "sm")}><RotateCcw className="h-3.5 w-3.5" /> Reopen</button>
            </form>
          ) : (
            <div className="space-y-4">
              <form action={setPortalTaskStatus} className="space-y-3">
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="status" value="done" />
                <label htmlFor="done-comment" className="block text-sm font-medium">Finished? Add a note on what was done (optional)</label>
                <Textarea id="done-comment" name="comment" rows={2} maxLength={5000} placeholder="e.g. Booked 12 March, 6pm, online. Invite sent." />
                <button type="submit" className={buttonClass("primary", "md")}><CheckCircle2 className="h-4 w-4" /> Mark as done</button>
              </form>
              <form action={setPortalTaskStatus} className="border-t border-line pt-4">
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="status" value={task.status === "doing" ? "todo" : "doing"} />
                <button type="submit" className="text-sm font-medium underline decoration-sun decoration-2 underline-offset-4">
                  {task.status === "doing" ? "Move back to “To do”" : "Mark as in progress"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Comments */}
        <section id="comments" className="mt-10">
          <h2 className="text-lg font-bold">Comments</h2>
          <ol className="mt-4 space-y-3">
            {(comments ?? []).map((c) => (
              <li key={c.id} className={cn("rounded-2xl border p-4", c.kind === "completed" ? "border-ok/30 bg-[#f3faf6]" : "border-line bg-white")}>
                <div className="flex items-center gap-2.5 text-sm">
                  <Avatar name={who(c.author_id)} size={26} />
                  <span className="font-semibold">{who(c.author_id)}</span>
                  {c.kind === "completed" && <span className="inline-flex items-center gap-1 text-xs font-semibold text-ok"><CheckCircle2 className="h-3.5 w-3.5" /> marked done</span>}
                  {c.kind === "reopened" && <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted"><RotateCcw className="h-3.5 w-3.5" /> reopened</span>}
                  <span className="text-xs text-muted">· {timeAgo(c.created_at)}</span>
                  {c.author_id === me.id && (
                    <form action={deletePortalTaskComment} className="ml-auto">
                      <input type="hidden" name="commentId" value={c.id} />
                      <ConfirmButton message="Delete this comment?" className="text-xs text-muted hover:text-bad">Delete</ConfirmButton>
                    </form>
                  )}
                </div>
                <RichText text={c.body} className="mt-2 text-[15px] leading-relaxed" />
              </li>
            ))}
            {!comments?.length && <li className="text-sm text-muted">No comments yet.</li>}
          </ol>
          <div className="mt-4">
            <ActionForm action={addPortalTaskComment} submitLabel="Comment" pendingLabel="Posting…" replaceOnSuccess={false} className="space-y-3">
              <input type="hidden" name="id" value={task.id} />
              <label htmlFor="c-body" className="sr-only">Add a comment</label>
              <Textarea id="c-body" name="body" rows={2} required maxLength={5000} placeholder="Add a comment or update" />
            </ActionForm>
          </div>
        </section>
      </article>

      <aside className="lg:pt-24">
        <div className="rounded-3xl border border-line bg-white p-6">
          <p className="mb-5 font-semibold">Edit task</p>
          <TaskForm members={members} task={task} />
          <form action={deletePortalTask} className="mt-5 border-t border-line pt-4">
            <input type="hidden" name="id" value={task.id} />
            <ConfirmButton message={`Delete “${task.title}” and its comments for everyone?`} className="text-sm text-muted hover:text-bad">Delete task</ConfirmButton>
          </form>
        </div>
      </aside>
    </div>
  );
}
