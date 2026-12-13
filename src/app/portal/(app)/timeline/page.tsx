import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import {
  Assignees,
  londonToday,
  StatusToggle,
  type Task,
} from "@/components/portal/tasks";
import { ButtonLink } from "@/components/ui/button";
import { portalMembers, requirePortalMember } from "@/lib/portal/auth";
import { portalAdmin } from "@/lib/portal/supabase";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Timeline" };

const monthLabel = (ym: string) =>
  new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${ym}-01T00:00:00Z`));
const dayLabel = (d: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${d}T00:00:00Z`));

export default async function TimelinePage() {
  await requirePortalMember();
  const [{ data }, members] = await Promise.all([
    portalAdmin().from("portal_tasks").select("*"),
    portalMembers(),
  ]);
  const names = new Map(members.map((m) => [m.id, m.name]));
  const all = (data ?? []) as Task[];
  const today = londonToday();

  const dated = all
    .filter((t) => t.due_date)
    .sort(
      (a, b) =>
        a.due_date!.localeCompare(b.due_date!) ||
        a.created_at.localeCompare(b.created_at),
    );
  const undated = all.filter((t) => !t.due_date && t.status !== "done");
  const months = new Map<string, Task[]>();
  dated.forEach((t) => {
    const k = t.due_date!.slice(0, 7);
    months.set(k, [...(months.get(k) ?? []), t]);
  });
  // Where the "Today" marker goes: before the first task due today or later.
  const firstUpcoming = dated.find((t) => t.due_date! >= today)?.id;

  return (
    <div className="max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-muted">Timeline</p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em]">
            What&apos;s due when
          </h1>
          <p className="mt-2 text-muted">
            Every task with a date, in order. Give a task a due date on the
            to-do list to put it here.
          </p>
        </div>
        <ButtonLink href="/portal/tasks">
          <Plus className="h-4 w-4" /> Add a task
        </ButtonLink>
      </div>

      {dated.length === 0 && (
        <p className="mt-12 rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">
          No dated tasks yet.
        </p>
      )}

      <div className="mt-12 space-y-12">
        {[...months.entries()].map(([ym, tasks]) => (
          <Fragment key={ym}>
            {tasks[0].id === firstUpcoming && <TodayMarker />}
            <section className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:gap-8">
              <h2
                className={cn(
                  "text-xl font-bold tracking-tight sm:sticky sm:top-36 sm:self-start",
                  ym < today.slice(0, 7) && "text-muted",
                )}
              >
                {monthLabel(ym)}
              </h2>
              <ol className="relative border-l-2 border-line pl-7">
                {tasks.map((t) => {
                  const done = t.status === "done";
                  const overdue = !done && t.due_date! < today;
                  return (
                    <li key={t.id} className="relative pb-7 last:pb-0">
                      {t.id === firstUpcoming && t.id !== tasks[0].id && (
                        <div className="mb-6 -ml-7 flex items-center gap-2">
                          <span
                            className="-ml-[7px] h-3 w-3 rounded-full bg-sun ring-4 ring-sun/30"
                            aria-hidden
                          />
                          <span className="font-mono text-[11px] font-semibold tracking-[0.15em] uppercase">
                            Today
                          </span>
                          <span className="h-px flex-1 bg-sun" aria-hidden />
                        </div>
                      )}
                      <div className="relative">
                        <span
                          className={cn(
                            "absolute top-1.5 -left-[35px] h-3 w-3 rounded-full border-2 bg-white",
                            done
                              ? "border-ok bg-ok"
                              : overdue
                                ? "border-bad"
                                : "border-ink",
                          )}
                          aria-hidden
                        />
                        <div className="flex items-start gap-3">
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "font-mono text-xs",
                                overdue
                                  ? "font-semibold text-bad"
                                  : "text-muted",
                              )}
                            >
                              {dayLabel(t.due_date!)}
                              {overdue && " · overdue"}
                            </p>
                            <Link
                              href={`/portal/tasks/${t.id}`}
                              className={cn(
                                "mt-0.5 block font-semibold hover:underline",
                                done && "text-muted line-through",
                              )}
                            >
                              {t.title}
                            </Link>
                            <div className="mt-1.5">
                              <Assignees
                                ids={t.assignees}
                                names={names}
                                compact
                              />
                            </div>
                          </div>
                          <StatusToggle task={t} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </Fragment>
        ))}
      </div>

      {undated.length > 0 && (
        <section className="mt-14 rounded-3xl border border-line bg-white p-6">
          <h2 className="font-semibold">No date yet</h2>
          <p className="mt-1 text-sm text-muted">
            Open tasks without a due date. Add one to place them on the
            timeline.
          </p>
          <ul className="mt-4 divide-y divide-line">
            {undated.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <Link
                  href={`/portal/tasks/${t.id}`}
                  className="font-medium hover:underline"
                >
                  {t.title}
                </Link>
                <Assignees ids={t.assignees} names={names} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function TodayMarker() {
  return (
    <div className="flex items-center gap-3">
      <span
        className="h-3 w-3 rounded-full bg-sun ring-4 ring-sun/30"
        aria-hidden
      />
      <span className="font-mono text-[11px] font-semibold tracking-[0.15em] uppercase">
        Today
      </span>
      <span className="h-px flex-1 bg-sun" aria-hidden />
    </div>
  );
}
