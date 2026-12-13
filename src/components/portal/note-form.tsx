import { ActionForm } from "@/components/ui/action-form";
import { Field, Input, Textarea } from "@/components/ui/form";
import { savePortalNote } from "@/lib/portal/actions";

export type NoteFields = { id?: string; title: string; meetingDate: string; attendees: string; body: string };

export function NoteForm({ note }: { note: NoteFields }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <ActionForm action={savePortalNote} submitLabel={note.id ? "Save changes" : "Save notes"} pendingLabel="Saving…" replaceOnSuccess={false}>
        {note.id && <input type="hidden" name="id" value={note.id} />}
        <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
          <Field label="Title" htmlFor="n-title" required>
            <Input id="n-title" name="title" defaultValue={note.title} maxLength={200} required placeholder="e.g. Founders' weekly sync" />
          </Field>
          <Field label="Meeting date" htmlFor="n-date" required>
            <Input id="n-date" name="meetingDate" type="date" defaultValue={note.meetingDate} required />
          </Field>
        </div>
        <Field label="Attendees" htmlFor="n-att">
          <Input id="n-att" name="attendees" defaultValue={note.attendees} maxLength={500} placeholder="Who was there" />
        </Field>
        <Field label="Notes" htmlFor="n-body" hint="Use “## ” for headings and “- ” for bullet points (e.g. actions).">
          <Textarea id="n-body" name="body" defaultValue={note.body} rows={18} className="font-mono text-sm" placeholder={"## Agenda\n- \n\n## Decisions\n- \n\n## Actions\n- Name: task, by date"} />
        </Field>
      </ActionForm>
    </div>
  );
}
