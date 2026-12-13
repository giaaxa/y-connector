import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Founders' portal", template: "%s · Founders' portal" },
  robots: { index: false, follow: false },
};

export default function PortalRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-mist">{children}</div>;
}
