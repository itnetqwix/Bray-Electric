import { AdminNav } from "@/components/admin/AdminNav";
import { requireUser } from "@/lib/auth/session";
import { logoutAction } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.brayelectricfl.com";
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminNav userName={user.name} role={user.role} siteUrl={siteUrl} logout={logoutAction} />
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
    </div>
  );
}
