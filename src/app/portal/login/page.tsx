import { Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Input } from "@/components/ui/form";
import { Notice } from "@/components/ui/primitives";
import { portalSignIn } from "@/lib/portal/actions";
import { getPortalMember } from "@/lib/portal/auth";
import { isPortalConfigured } from "@/lib/portal/config";

export const metadata: Metadata = { title: "Sign in" };

export default async function PortalLoginPage() {
  if (await getPortalMember()) redirect("/portal");
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-20 items-center justify-between pr-5 pl-3 sm:pr-8 sm:pl-5">
        <Logo imgClassName="h-16" />
        <Link href="/" className="text-sm font-medium text-muted hover:text-ink">Back to site</Link>
      </header>
      <main id="main" className="flex flex-1 items-center justify-center px-5 pb-20">
        <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.25)] sm:p-10">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sun"><Lock className="h-5 w-5" aria-hidden /></span>
          <h1 className="mt-6 text-3xl font-bold tracking-[-0.03em]">Founders&apos; portal</h1>
          <p className="mt-2 text-muted">Private workspace for Y Connector&apos;s founding team.</p>
          <div className="mt-8">
            {isPortalConfigured ? (
              <ActionForm action={portalSignIn} submitLabel="Sign in" pendingLabel="Signing in…" replaceOnSuccess={false} submitClassName="w-full">
                <Field label="Email" htmlFor="p-email" required>
                  <Input id="p-email" name="email" type="email" autoComplete="email" required />
                </Field>
                <Field label="Password" htmlFor="p-pass" required>
                  <Input id="p-pass" name="password" type="password" autoComplete="current-password" required />
                </Field>
              </ActionForm>
            ) : (
              <Notice tone="neutral" title="Not connected yet">
                The portal&apos;s database hasn&apos;t been connected. Add the PORTAL_SUPABASE_* settings to turn it on.
              </Notice>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
