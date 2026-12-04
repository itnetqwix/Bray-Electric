import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Bray Admin", template: "%s | Bray Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen flex-1 bg-[#F4F5F6] text-[#231F20]">{children}</div>;
}
