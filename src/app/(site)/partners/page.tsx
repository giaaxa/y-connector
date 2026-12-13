import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { ActionForm } from "@/components/ui/action-form";
import { ButtonLink } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { MultiSelect, ShortAnswer } from "@/components/ui/multi-select";
import { Container, Notice, SectionHeading } from "@/components/ui/primitives";
import { partnerEnquiry } from "@/lib/actions/member";
import { PARTNER_LEVELS, PROTOTYPE_TEAM_OPTIONS, SHORT_ANSWER_MAX } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Partner with us",
  description: "Champions, trustees, tech mentors, seed-corn backers, donors, industry partners and local government: ways to support Y Connector.",
};

export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const { level } = await searchParams;
  const preselect = PARTNER_LEVELS.some((l) => l.key === level) ? level : "";
  return (
    <>
      <PageHero
        eyebrow="Partner with us"
        title={<>Every kind of support <span className="mark">moves us forward.</span></>}
        intro="From cheering us on to funding prototypes, there's a way for everyone to back the next generation of tech builders."
      >
        <ButtonLink href="#get-involved" size="lg">Get involved <ArrowRight className="h-4 w-4" /></ButtonLink>
      </PageHero>

      <section className="py-20 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Sliding scale of support"
              title="Seven ways to back us."
              intro="Pick the level that fits you. You can start small and grow your involvement over time."
            />
          </div>
          <ol className="border-b border-ink">
            {PARTNER_LEVELS.map((l, i) => (
              <li key={l.key} className="group grid gap-x-8 gap-y-3 border-t border-ink py-8 sm:grid-cols-[4.5rem_1fr]">
                <div className="flex items-center gap-3 sm:block">
                  <span className="font-mono text-sm text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  {/* Scale meter: fills up as the level rises */}
                  <span className="flex items-end gap-[3px] sm:mt-3" aria-hidden>
                    {PARTNER_LEVELS.map((_, j) => (
                      <span key={j} className={j <= i ? "w-1.5 rounded-sm bg-sun" : "w-1.5 rounded-sm bg-line"} style={{ height: 6 + j * 3 }} />
                    ))}
                  </span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold tracking-[-0.03em] sm:text-3xl">{l.title}</h3>
                  <p className="mt-2 max-w-xl text-lg text-ink-soft">{l.body}</p>
                  <dl className="mt-4 grid max-w-xl gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                    <div><dt className="font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">You give</dt><dd className="mt-0.5">{l.gives}</dd></div>
                    <div><dt className="font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">You get</dt><dd className="mt-0.5">{l.gets}</dd></div>
                  </dl>
                  <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
                    <Link href={`/partners?level=${l.key}#get-involved`} scroll={false} className="underline decoration-sun decoration-2 underline-offset-4 hover:decoration-ink">
                      Choose this level
                    </Link>
                    {"href" in l && <Link href={l.href} className="text-muted hover:text-ink">See sponsorship packages →</Link>}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-t border-line bg-mist py-20 sm:py-24" id="get-involved">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading
              eyebrow="Get involved"
              title="Tell us how you'd like to help."
              intro="Mentors: choose the areas you'd like to support so we can match you with the right prototyping and training teams."
            />
            <Notice tone="neutral" className="mt-8">
              Y Connector doesn&apos;t pool member money, offer investments or promise returns. Seed-corn backers deal directly with
              founders, and donors and sponsors support our programmes.
            </Notice>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-10">
            <ActionForm action={partnerEnquiry} submitLabel="Send" pendingLabel="Sending…">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Name" htmlFor="pt-name" required><Input id="pt-name" name="name" autoComplete="name" required /></Field>
                <Field label="Email" htmlFor="pt-email" required><Input id="pt-email" name="email" type="email" autoComplete="email" required /></Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="I'd like to be a…" htmlFor="pt-level" required>
                  <Select id="pt-level" name="level" defaultValue={preselect} key={preselect} required>
                    <option value="" disabled>Choose a level</option>
                    {PARTNER_LEVELS.map((l) => <option key={l.key} value={l.key}>{l.title}</option>)}
                  </Select>
                </Field>
                <Field label="Organisation" htmlFor="pt-org" hint="Optional"><Input id="pt-org" name="organisation" autoComplete="organization" /></Field>
              </div>
              <Field label="Areas you're interested in" htmlFor="pt-teams" hint="The prototyping and training teams you'd like to support.">
                <MultiSelect id="pt-teams" name="teams" options={PROTOTYPE_TEAM_OPTIONS} placeholder="Choose areas…" />
              </Field>
              <Field label="Other area" htmlFor="pt-other" hint={`Optional. Up to ${SHORT_ANSWER_MAX} characters.`}>
                <ShortAnswer id="pt-other" name="teamsOther" max={SHORT_ANSWER_MAX} placeholder="Something not listed?" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="What's your background in?" htmlFor="pt-bg" hint={`Up to ${SHORT_ANSWER_MAX} characters.`}>
                  <ShortAnswer id="pt-bg" name="background" max={SHORT_ANSWER_MAX} />
                </Field>
                <Field label="What skills do you already have?" htmlFor="pt-skills" hint={`Up to ${SHORT_ANSWER_MAX} characters.`}>
                  <ShortAnswer id="pt-skills" name="skills" max={SHORT_ANSWER_MAX} />
                </Field>
              </div>
              <Field label="Anything else?" htmlFor="pt-msg"><Textarea id="pt-msg" name="message" rows={4} /></Field>
              <Checkbox name="consent" required label={<>I agree to Y Connector contacting me about partnering, as described in the <Link href="/legal/privacy" className="underline">privacy policy</Link>.</>} />
            </ActionForm>
          </div>
        </Container>
      </section>
    </>
  );
}
