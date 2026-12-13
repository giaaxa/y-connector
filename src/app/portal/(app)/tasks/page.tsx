import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TaskForm, TaskRow, type Task } from "@/components/portal/tasks";
import { portalMembers, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "To-do" };

const VIEWS = [
  { key: "open", label: "Open" },
  { key: "mine", label: "Mine" },
  { key: "done", label: "Done" },
] as const;

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const me = await requirePortalMember();
  const sp = await searchParams;
  const view = VIEWS.some((v) => v.key === sp.view) ? sp.view! : "open";
  const db = portalAdmin();
  const [{ data }, { data: comments }, members] = await Promise.all([
    db.from("portal_tasks").select("*"),
    db.from("portal_task_comments").select("task_id"),
    portalMembers(),
  ]);
  const names = new Map(members.map((m) => [m.id, m.name]));
  const counts = new Map<string, number>();
  (comments ?? []).forEach((c) => counts.set(c.task_id, (counts.get(c.task_id) ?? 0) + 1));

  const all = (data ?? []) as Task[];
  const byDue = (a: Task, b: Task) => (a.due_date ?? "9999") .localeCompare(b.due_date ?? "9999") || a.created_at.localeCompare(b.created_at);
  const tasks =
    view === "done"
      ? all.filter((t) => t.status === "done").sort((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? ""))
      : all.filter((t) => t.status !== "done" && (view !== "mine" || t.assignees.includes(me.id))).sort(byDue);
  const openCount = all.filter((t) => t.status !== "done").length;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <section>
        <p className="eyebrow text-muted">To-do</p>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em]">Team tasks</h1>
        <p className="mt-2 text-muted">{openCount} open. Anyone can add, edit, tag people and tick things off.</p>

        <div className="mt-8 flex gap-1 border-b border-line">
          {VIEWS.map((v) => (
            <Link
              key={v.key}
              href={v.key === "open" ? "/portal/tasks" : `/portal/tasks?view=${v.key}`}
              aria-current={view === v.key ? "page" : undefined}
              className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium", view === v.key ? "border-sun text-ink" : "border-transparent text-muted hover:text-ink")}
            >
              {v.label}
            </Link>
          ))}
        </div>

        <ul className="border-b border-line">
          {tasks.map((t) => <TaskRow key={t.id} task={t} names={names} comments={counts.get(t.id) ?? 0} />)}
          {!tasks.length && (
            <li className="py-12 text-center text-sm text-muted">
              {view === "done" ? "Nothing ticked off yet." : view === "mine" ? "Nothing assigned to you." : "No open tasks. Add one."}
            </li>
          )}
        </ul>
      </section>

      <aside className="lg:pt-24">
        <div className="rounded-3xl border border-line bg-white p-6">
          <p className="mb-5 flex items-center gap-2 font-semibold"><Plus className="h-4 w-4" /> Add a task</p>
          <TaskForm members={members} />
        </div>
      </aside>
    </div>
  );
}
