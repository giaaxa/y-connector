import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { PortalNav } from "@/components/portal/nav";
import { Avatar } from "@/components/ui/primitives";
import { portalSignOut } from "@/lib/portal/actions";
import { requirePortalMember } from "@/lib/portal/auth";

export default async function PortalAppLayout({ children }: { children: React.ReactNode }) {
  const me = await requirePortalMember();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="flex h-20 items-center gap-4 pr-4 pl-3 sm:pr-6 sm:pl-5">
          <Logo href="/portal" imgClassName="h-16" />
          <span className="hidden rounded-full bg-ink px-3 py-1 font-mono text-[11px] tracking-[0.15em] text-sun uppercase sm:inline">Founders</span>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-right text-sm leading-tight sm:block">
              <span className="block font-semibold">{me.name}</span>
              <span className="block text-xs text-muted">{me.email}</span>
            </span>
            <Avatar name={me.name} size={36} />
            <form action={portalSignOut}>
              <button type="submit" className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-fog hover:text-ink" aria-label="Sign out" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
        <PortalNav />
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">{children}</main>
    </>
  );
}
