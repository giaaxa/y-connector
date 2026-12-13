"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/portal", label: "Updates" },
  { href: "/portal/tasks", label: "To-do" },
  { href: "/portal/timeline", label: "Timeline" },
  { href: "/portal/notes", label: "Meeting notes" },
  { href: "/portal/documents", label: "Documents" },
];

export function PortalNav() {
  const path = usePathname();
  return (
    <nav aria-label="Portal" className="flex gap-1 overflow-x-auto px-3 sm:px-5">
      {ITEMS.map((i) => {
        const active = i.href === "/portal" ? path === "/portal" : path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 px-3 py-3 text-sm font-medium text-ink/60 transition hover:text-ink",
              active && "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-sun",
            )}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
