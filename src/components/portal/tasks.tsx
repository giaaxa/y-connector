import { Check, MessageSquare } from "lucide-react";
import Link from "next/link";
import { ActionForm } from "@/components/ui/action-form";
import { ChipCheckbox, Field, Input, Textarea } from "@/components/ui/form";
import { Avatar } from "@/components/ui/primitives";
import { createPortalTask, setPortalTaskStatus, updatePortalTask } from "@/lib/portal/actions";
import { cn } from "@/lib/utils";

export type Task = {
  id: string;
  title: string;
  details: string;
  due_date: string | null;
  status: "todo" | "doing" | "done";
  assignees: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
  completed_at: string | null;
  completed_by: string | null;
};
export type Member = { id: string; name: string };

export const STATUS_LABEL = { todo: "To do", doing: "In progress", done: "Done" } as const;

/** YYYY-MM-DD for today in London. */
export function londonToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
}

export function formatDue(d: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
}

export function TaskForm({ members, task }: { members: Member[]; task?: Task }) {
  return (
    <ActionForm
      action={task ? updatePortalTask : createPortalTask}
      submitLabel={task ? "Save changes" : "Add task"}
      pendingLabel="Saving…"
      replaceOnSuccess={false}
    >
      {task && <input type="hidden" name="id" value={task.id} />}
      <div className="grid gap-5">
        <Field label="Task" htmlFor={`t-title-${task?.id ?? "new"}`} required>
          <Input id={`t-title-${task?.id ?? "new"}`} name="title" defaultValue={task?.title} maxLength={200} required placeholder="e.g. Draft the business plan" />
        </Field>
        <Field label="Due date" htmlFor={`t-due-${task?.id ?? "new"}`} hint="Optional">
          <Input id={`t-due-${task?.id ?? "new"}`} name="dueDate" type="date" defaultValue={task?.due_date ?? ""} />
        </Field>
      </div>
      <div>
        <p className="mb-2.5 text-sm font-medium">Who&apos;s on it</p>
        <div className="flex flex-wrap gap-2">
          {members.map((m) => (
            <ChipCheckbox key={m.id} name="assignees" value={m.id} label={m.name} defaultChecked={task?.assignees.includes(m.id)} />
          ))}
        </div>
      </div>
      <Field label="Details" htmlFor={`t-details-${task?.id ?? "new"}`} hint="Optional">
        <Textarea id={`t-details-${task?.id ?? "new"}`} name="details" defaultValue={task?.details} rows={3} maxLength={5000} />
      </Field>
    </ActionForm>
  );
}

/** Round button that ticks a task off (or reopens it). */
export function StatusToggle({ task }: { task: Task }) {
  const done = task.status === "done";
  return (
    <form action={setPortalTaskStatus}>
      <input type="hidden" name="id" value={task.id} />
      <input type="hidden" name="status" value={done ? "todo" : "done"} />
      <button
        type="submit"
        aria-label={done ? `Reopen “${task.title}”` : `Mark “${task.title}” as done`}
        title={done ? "Reopen" : "Mark as done"}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-full border-2 transition",
          done ? "border-ok bg-ok text-white" : "border-ink/25 text-transparent hover:border-ink hover:text-ink/40",
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>
    </form>
  );
}

export function Assignees({ ids, names, compact = false }: { ids: string[]; names: Map<string, string>; compact?: boolean }) {
  if (!ids.length) return <span className="text-xs text-subtle">Unassigned</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {ids.map((id) => {
        const n = names.get(id) ?? "Founder";
        return (
          <span key={id} className="inline-flex items-center gap-1.5 text-xs">
            <Avatar name={n} size={compact ? 20 : 22} />
            {n}
          </span>
        );
      })}
    </span>
  );
}

export function DueLabel({ due, done }: { due: string | null; done: boolean }) {
  if (!due) return null;
  const today = londonToday();
  const overdue = !done && due < today;
  const isToday = !done && due === today;
  return (
    <span className={cn("font-mono text-xs", overdue ? "font-semibold text-bad" : isToday ? "font-semibold text-ink" : "text-muted")}>
      {overdue ? "Overdue · " : isToday ? "Today · " : ""}
      {formatDue(due)}
    </span>
  );
}

export function TaskRow({ task, names, comments }: { task: Task; names: Map<string, string>; comments: number }) {
  const done = task.status === "done";
  return (
    <li className="flex items-start gap-4 border-t border-line py-4">
      <div className="pt-0.5"><StatusToggle task={task} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link href={`/portal/tasks/${task.id}`} className={cn("font-semibold hover:underline", done && "text-muted line-through")}>
            {task.title}
          </Link>
          {task.status === "doing" && <span className="rounded-full bg-sun-soft px-2 py-0.5 text-[11px] font-semibold">In progress</span>}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <DueLabel due={task.due_date} done={done} />
          <Assignees ids={task.assignees} names={names} />
          {comments > 0 && (
            <Link href={`/portal/tasks/${task.id}#comments`} className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
              <MessageSquare className="h-3.5 w-3.5" /> {comments}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
