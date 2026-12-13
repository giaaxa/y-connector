"use client";

import { Plus, Upload, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useMemo, useState } from "react";
import { Checkbox, ChipCheckbox, Field, FormMessage, Input, Select, SubmitButton, Textarea } from "@/components/ui/form";
import { submitApplication } from "@/lib/actions/auth";
import type { ActionState } from "@/lib/actions/types";
import { MultiSelect, ShortAnswer } from "@/components/ui/multi-select";
import { INTEREST_OPTIONS, MAX_TEAMMATES, PROTOTYPE_TEAM_OPTIONS, SHORT_ANSWER_MAX } from "@/lib/constants";
import type { Application, StudentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ApplicationForm({
  requirePassword,
  existing,
  email,
  referral,
  maxAge,
  recentYears,
  prices,
}: {
  requirePassword: boolean;
  existing: Application | null;
  email?: string;
  referral?: string;
  maxAge: number;
  recentYears: number;
  /** Display prices, e.g. "£30". */
  prices: { annualFrom: string; annualTo: string; lifetime: string };
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(submitApplication, null);
  const [status, setStatus] = useState<StudentStatus>(existing?.studentStatus ?? "student");
  const [plan, setPlan] = useState<"annual" | "lifetime">(existing?.preferredPlan ?? "annual");
  const school = status === "school";
  const [dob, setDob] = useState(existing?.dateOfBirth ?? "");
  const [fileName, setFileName] = useState("");
  const e = state?.errors ?? {};
  const thisYear = new Date().getFullYear();

  const ageHint = useMemo(() => {
    if (!dob) return null;
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) age--;
    if (age >= maxAge) return `Membership is open to people under ${maxAge}.`;
    if (age < 16) return "Members must be at least 16.";
    return null;
  }, [dob, maxAge]);

  if (state?.ok) {
    return (
      <div role="status" className="rounded-3xl border border-line bg-mist p-8">
        <p className="text-2xl font-bold">Almost there.</p>
        <p className="mt-2 text-ink-soft">{state.message}</p>
      </div>
    );
  }

  return (
    <form
      className="space-y-10"
      noValidate
      // Submit via onSubmit (not the action prop) so React doesn't reset the form:
      // if the server finds a problem, the applicant's answers stay filled in.
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      {referral && <input type="hidden" name="ref" value={referral} />}

      <fieldset>
        <legend className="eyebrow mb-5 text-muted">01 · Membership type</legend>
        <p className="mb-4 text-sm text-muted">What are you applying for? You&apos;ll only pay once your eligibility is verified.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["annual", "Annual", `${prices.annualFrom} to ${prices.annualTo} a year`, "Price depends on your status. Renews yearly, cancel any time."],
            ["lifetime", "Lifetime", `${prices.lifetime} once`, "Pay once, never renew."],
          ] as const).map(([v, title, price, note]) => (
            <label
              key={v}
              className={cn(
                "flex cursor-pointer flex-col rounded-2xl border p-5 transition",
                plan === v ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40",
              )}
            >
              <span className="flex items-center justify-between">
                <span className={cn("eyebrow", plan === v ? "text-sun" : "text-muted")}>{title}</span>
                <input type="radio" name="preferredPlan" value={v} checked={plan === v} onChange={() => setPlan(v)} className="h-4 w-4 accent-sun" />
              </span>
              <span className="mt-2 text-2xl font-bold tracking-tight">{price}</span>
              <span className={cn("mt-1 text-sm", plan === v ? "text-white/60" : "text-muted")}>{note}</span>
            </label>
          ))}
        </div>
        {e.preferredPlan && <p className="mt-2 text-xs font-medium text-bad">{e.preferredPlan}</p>}
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="eyebrow mb-5 text-muted">02 · About you</legend>
        <Field label="Full name" htmlFor="fullName" required error={e.fullName}>
          <Input id="fullName" name="fullName" autoComplete="name" defaultValue={existing?.fullName} required aria-invalid={!!e.fullName} />
        </Field>
        {!email ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Email address" htmlFor="email" required error={e.email}>
              <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!e.email} />
            </Field>
            {requirePassword && (
              <Field label="Password" htmlFor="password" required error={e.password} hint="At least 10 characters.">
                <Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!e.password} />
              </Field>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Signed in as <strong className="text-ink">{email}</strong></p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Date of birth" htmlFor="dob" required error={e.dateOfBirth ?? ageHint ?? undefined} hint="Kept private. Used only to confirm eligibility.">
            <Input id="dob" name="dateOfBirth" type="date" required value={dob} onChange={(ev) => setDob(ev.target.value)} max={new Date().toISOString().slice(0, 10)} aria-invalid={!!(e.dateOfBirth || ageHint)} />
          </Field>
          <Field label="City or country" htmlFor="location" required error={e.location}>
            <Input id="location" name="location" autoComplete="address-level2" defaultValue={existing?.location} placeholder="e.g. London" required aria-invalid={!!e.location} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="eyebrow mb-5 text-muted">03 · Your education</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="I am…" htmlFor="studentStatus" required error={e.studentStatus} hint={school ? "Including if you've just finished school or college." : undefined}>
            <Select id="studentStatus" name="studentStatus" value={status} onChange={(ev) => setStatus(ev.target.value as StudentStatus)}>
              <option value="student">A current university student</option>
              <option value="alumni">A university graduate</option>
              <option value="school">At school or college (16–18)</option>
            </Select>
          </Field>
          {status === "alumni" && (
            <Field label="Graduation year" htmlFor="graduationYear" required error={e.graduationYear} hint={recentYears > 0 ? `Within the last ${recentYears} years.` : undefined}>
              <Input id="graduationYear" name="graduationYear" type="number" inputMode="numeric" min={thisYear - 30} max={thisYear} defaultValue={existing?.graduationYear ?? ""} required aria-invalid={!!e.graduationYear} />
            </Field>
          )}
        </div>
        <Field label={school ? "School or college" : "University"} htmlFor="university" required error={e.university} hint={school ? "Where you study now, or where you finished." : undefined}>
          <Input id="university" name="university" list={school ? undefined : "unis"} defaultValue={existing?.university} placeholder={school ? "e.g. Colchester Sixth Form College" : undefined} required aria-invalid={!!e.university} />
          <datalist id="unis">
            <option value="University of Essex" />
          </datalist>
        </Field>
        <div className="rounded-2xl border border-line bg-mist p-5">
          <p className="text-sm font-semibold">Verify your status: choose either option</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label={school ? "School or college email" : "University email"} htmlFor="universityEmail" error={e.universityEmail} hint="We'll send a confirmation link.">
              <Input id="universityEmail" name="universityEmail" type="email" placeholder={school ? "you@college.ac.uk" : "you@university.ac.uk"} defaultValue={existing?.universityEmail} aria-invalid={!!e.universityEmail} />
            </Field>
            <Field
              label="Proof of status"
              htmlFor="proof"
              error={e.proof}
              hint={school ? "Student ID, enrolment letter or exam results · PDF, JPG or PNG · max 5 MB" : "PDF, JPG or PNG · max 5 MB · deleted after review"}
            >
              <label htmlFor="proof" className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink/25 bg-white px-3.5 py-2.5 text-sm text-muted transition hover:border-ink">
                <Upload className="h-4 w-4" />
                <span className="truncate">{fileName || (existing?.proofPath ? "Document on file. Replace?" : "Upload a document")}</span>
              </label>
              <input id="proof" name="proof" type="file" accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(ev) => setFileName(ev.target.files?.[0]?.name ?? "")} />
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="eyebrow mb-5 text-muted">04 · What you&apos;re into</legend>
        <div>
          <p className="mb-3 text-sm font-medium">Areas of interest</p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((i) => (
              <ChipCheckbox key={i} name="interests" value={i} defaultChecked={existing?.interests.includes(i)} />
            ))}
          </div>
        </div>
        <Field label="What are you working on, or hoping to build?" htmlFor="professionalInterests" hint="Optional. Helps us connect you with the right people.">
          <Textarea id="professionalInterests" name="professionalInterests" defaultValue={existing?.professionalInterests} maxLength={1000} />
        </Field>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="eyebrow mb-5 text-muted">05 · Prototyping &amp; training teams</legend>
        <p className="-mt-2 text-sm text-muted">
          Members and mentors work in small teams on prototypes and training. Pick the areas you&apos;d like to be part of.
        </p>
        <Field label="Teams I'd like to join" htmlFor="prototypeTeams" hint="Choose as many as you like." error={e.prototypeTeams}>
          <MultiSelect id="prototypeTeams" name="prototypeTeams" options={PROTOTYPE_TEAM_OPTIONS} defaultValue={existing?.prototypeTeams} placeholder="Choose areas…" />
        </Field>
        <Field label="Other area" htmlFor="prototypeTeamsOther" hint={`Optional. Up to ${SHORT_ANSWER_MAX} characters.`} error={e.prototypeTeamsOther}>
          <ShortAnswer id="prototypeTeamsOther" name="prototypeTeamsOther" max={SHORT_ANSWER_MAX} defaultValue={existing?.prototypeTeamsOther} placeholder="Something not listed?" invalid={!!e.prototypeTeamsOther} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="What's your background in?" htmlFor="background" hint={`Up to ${SHORT_ANSWER_MAX} characters.`} error={e.background}>
            <ShortAnswer id="background" name="background" max={SHORT_ANSWER_MAX} defaultValue={existing?.background} placeholder="e.g. Economics, then a year in fintech ops" invalid={!!e.background} />
          </Field>
          <Field label="What skills do you already have?" htmlFor="existingSkills" hint={`Up to ${SHORT_ANSWER_MAX} characters.`} error={e.existingSkills}>
            <ShortAnswer id="existingSkills" name="existingSkills" max={SHORT_ANSWER_MAX} defaultValue={existing?.existingSkills} placeholder="e.g. Python, Figma, social media" invalid={!!e.existingSkills} />
          </Field>
        </div>
        <div className="rounded-2xl border border-line bg-mist p-5">
          <p className="text-sm font-semibold">Do you want to be a Tech Ambassador?</p>
          <p className="mt-1 text-sm text-muted">
            Tech Ambassadors help run teams, events and campus outreach.{" "}
            <Link href="/ambassadors#requirements" target="_blank" className="font-medium text-ink underline decoration-sun decoration-2 underline-offset-4">See the requirements</Link>
          </p>
          <div className="mt-4 flex gap-6">
            {[["yes", "Yes, I'm interested"], ["no", "Not right now"]].map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name="techAmbassador" value={v} defaultChecked={(existing?.techAmbassador ? "yes" : "no") === v} className="h-4 w-4 accent-ink" />
                {l}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="eyebrow mb-5 text-muted">06 · Your team</legend>
        <TeamQuestion initial={existing?.teamEmails ?? []} error={e.teamEmails} />
      </fieldset>

      <div className="space-y-5 border-t border-line pt-8">
        <Checkbox
          name="consent"
          required
          label={
            <>
              I agree to the <Link href="/legal/terms" className="underline" target="_blank">terms</Link>, the{" "}
              <Link href="/legal/community-guidelines" className="underline" target="_blank">community guidelines</Link> and the{" "}
              <Link href="/legal/privacy" className="underline" target="_blank">privacy policy</Link>, including the processing of my eligibility information.
            </>
          }
        />
        {e.consent && <p className="text-xs font-medium text-bad">{e.consent}</p>}
        <FormMessage state={state} />
        <SubmitButton size="lg" className="w-full sm:w-auto" pendingLabel="Submitting…" pending={pending}>
          {existing ? "Update application" : "Submit application"}
        </SubmitButton>
        <p className="text-xs text-muted">You won&apos;t be charged now. Payment is only requested after your eligibility is verified.</p>
      </div>
    </form>
  );
}

/** "Are you coming in as a team?" with a growing list of teammate emails. */
function TeamQuestion({ initial, error }: { initial: string[]; error?: string }) {
  const [asTeam, setAsTeam] = useState(initial.length > 0);
  const [emails, setEmails] = useState<string[]>(initial.length ? initial : [""]);
  const update = (i: number, v: string) => setEmails((list) => list.map((x, j) => (j === i ? v : x)));
  return (
    <div>
      <input type="hidden" name="joiningAsTeam" value={asTeam ? "yes" : "no"} />
      <p className="text-sm font-medium">Are you coming in as a team?</p>
      <div className="mt-3 flex flex-wrap gap-6">
        {[["no", "No, just me"], ["yes", "Yes, we're a team"]].map(([v, l]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="joiningAsTeamChoice" value={v} checked={asTeam === (v === "yes")} onChange={() => setAsTeam(v === "yes")} className="h-4 w-4 accent-ink" />
            {l}
          </label>
        ))}
      </div>
      {asTeam && (
        <div className="mt-5 rounded-2xl border border-line bg-mist p-5">
          <p className="text-sm font-semibold">Your teammates&apos; emails</p>
          <p className="mt-1 text-sm text-muted">Each teammate still applies on their own. We&apos;ll use this to link you together.</p>
          <ul className="mt-4 space-y-2.5">
            {emails.map((v, i) => (
              <li key={i} className="flex items-center gap-2">
                <Input
                  type="email"
                  name="teamEmails"
                  value={v}
                  onChange={(ev) => update(i, ev.target.value)}
                  placeholder={`Teammate ${i + 1} email`}
                  aria-label={`Teammate ${i + 1} email`}
                  aria-invalid={!!error}
                />
                {emails.length > 1 && (
                  <button type="button" onClick={() => setEmails((list) => list.filter((_, j) => j !== i))} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-white hover:text-ink" aria-label={`Remove teammate ${i + 1}`}>
                    <X className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {emails.length < MAX_TEAMMATES && (
            <button type="button" onClick={() => setEmails((list) => [...list, ""])} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-sun decoration-2 underline-offset-4">
              <Plus className="h-4 w-4" /> Add another teammate
            </button>
          )}
          {error && <p className="mt-3 text-xs font-medium text-bad">{error}</p>}
        </div>
      )}
    </div>
  );
}
