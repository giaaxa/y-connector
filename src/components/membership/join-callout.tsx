import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Full-width "join the network" panel that links to the membership application. */
export function JoinCallout({ className }: { className?: string }) {
  return (
    <Link
      href="/join"
      className={cn(
        "group relative flex flex-col gap-6 overflow-hidden rounded-[2rem] bg-ink p-8 text-white transition hover:bg-ink-soft sm:flex-row sm:items-center sm:justify-between sm:p-10",
        className,
      )}
    >
      <svg aria-hidden viewBox="0 0 600 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        <ellipse cx="470" cy="100" rx="230" ry="70" fill="none" stroke="#FFCC00" strokeOpacity="0.35" strokeWidth="1.5" transform="rotate(-10 470 100)" />
      </svg>
      <div className="relative">
        <p className="font-mono text-[11px] tracking-[0.2em] text-sun uppercase">Join the network</p>
        <p className="mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Ready to start building?</p>
        <p className="mt-2 max-w-lg text-white/70">Apply in about four minutes. You won&apos;t pay anything until your eligibility is verified.</p>
      </div>
      <span className="relative inline-flex h-13 shrink-0 items-center gap-2 self-start rounded-full bg-sun px-7 font-semibold text-ink transition group-hover:gap-3 sm:self-auto">
        Apply for membership <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
