import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { ActionForm } from "@/components/ui/action-form";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { MultiSelect, ShortAnswer } from "@/components/ui/multi-select";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { applyAmbassador } from "@/lib/actions/member";
import { PROTOTYPE_TEAM_OPTIONS, SHORT_ANSWER_MAX } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Tech Ambassadors",
  description: "Become a Y Connector Tech Ambassador: help run prototyping teams, events and campus outreach.",
};

const ROLES = [
  { t: "Lead a team", b: "Help a prototyping or training team stay on track between sessions." },
  { t: "Run events", b: "Plan and host meetups, workshops and build sessions." },
  { t: "Welcome members", b: "Be the friendly first face for new joiners and mentors." },
  { t: "Grow a chapter", b: "Bring Y Connector to your campus or city." },
];

// DRAFT requirements — confirm with the founding team.
const REQUIREMENTS = [
  "A Y Connector member, or applying to become one (aged 16 to 37, at school, college or university, or a graduate).",
  "Practical skills in, or a strong interest in, at least one of our prototyping and training areas.",
  "Able to give regular time each month, including joining the monthly prototype sessions.",
  "Follows our community guidelines and code of conduct, and treats every member with respect.",
  "Represents Y Connector positively, online and on campus.",
];

export default function AmbassadorsPage() {
  return (
    <>
      <PageHero
        eyebrow="Tech Ambassadors"
        title={<>Grow it with us. <span className="mark">Grassroots</span> means you.</>}
        intro="Tech Ambassadors help run prototyping teams, events and campus outreach. It's a volunteer role with real responsibility and plenty of credit."
      />

      <section className="py-16 sm:py-20">
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow="What ambassadors do" title="Four ways to lead." />
            <ol className="mt-8 border-b border-ink">
              {ROLES.map((r, i) => (
                <li key={r.t} className="grid gap-x-6 border-t border-ink py-5 sm:grid-cols-[2.5rem_1fr]">
                  <span className="font-mono text-sm text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-lg font-bold tracking-tight">{r.t}</p>
                    <p className="mt-1 text-muted">{r.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div id="requirements" className="scroll-mt-28">
            <SectionHeading eyebrow="Requirements" title="Who we're looking for." />
            <ul className="mt-8 space-y-4">
              {REQUIREMENTS.map((r) => (
                <li key={r} className="flex gap-4">
                  <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-sun" aria-hidden />
                  <span className="text-ink-soft">{r}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted">
              Ambassador roles are voluntary. There are no financial referral rewards. Not a member yet?{" "}
              <Link href="/join" className="font-medium text-ink underline decoration-sun decoration-2 underline-offset-4">Apply to join</Link>{" "}
              and tick &ldquo;Tech Ambassador&rdquo; on the form.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-mist py-16 sm:py-20" id="apply">
        <Container className="max-w-3xl">
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight">Apply to be a Tech Ambassador</h2>
            <ActionForm action={applyAmbassador} submitLabel="Send application" pendingLabel="Sending…" className="mt-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Name" htmlFor="a-name" required><Input id="a-name" name="name" autoComplete="name" required /></Field>
                <Field label="Email" htmlFor="a-email" required><Input id="a-email" name="email" type="email" autoComplete="email" required /></Field>
              </div>
              <Field label="City / campus" htmlFor="a-loc"><Input id="a-loc" name="location" /></Field>
              <Field label="Teams you'd like to help with" htmlFor="a-teams">
                <MultiSelect id="a-teams" name="teams" options={PROTOTYPE_TEAM_OPTIONS} placeholder="Choose areas…" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="What's your background in?" htmlFor="a-bg" hint={`Up to ${SHORT_ANSWER_MAX} characters.`}>
                  <ShortAnswer id="a-bg" name="background" max={SHORT_ANSWER_MAX} />
                </Field>
                <Field label="What skills do you already have?" htmlFor="a-skills" hint={`Up to ${SHORT_ANSWER_MAX} characters.`}>
                  <ShortAnswer id="a-skills" name="skills" max={SHORT_ANSWER_MAX} />
                </Field>
              </div>
              <Field label="Why you?" htmlFor="a-msg"><Textarea id="a-msg" name="message" rows={4} /></Field>
              <Checkbox name="consent" required label="I agree to Y Connector using my details to process this application." />
            </ActionForm>
          </div>
        </Container>
      </section>
    </>
  );
}
