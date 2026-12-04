import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { getDb, settings, users } from "@/db";
import { requireUser } from "@/lib/auth/session";
import { getRawSiteOverrides } from "@/lib/site-config";
import { DEFAULT_CONTACT } from "@/lib/site-contact";
import { PageHeader } from "@/components/admin/ui";
import { SettingsClient } from "@/components/admin/SettingsClient";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  const isOwner = user.role === "owner";
  const db = getDb();

  const [team, overrides, notif] = isOwner
    ? await Promise.all([
        db
          .select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active, lastLoginAt: users.lastLoginAt })
          .from(users)
          .orderBy(asc(users.name)),
        getRawSiteOverrides(),
        db.select().from(settings).where(eq(settings.key, "notifications")).limit(1),
      ])
    : [[], {}, []];

  return (
    <>
      <PageHeader title="Settings" description="Your account, your team, and the contact details shown on the public website." />
      <SettingsClient
        me={{ id: user.id, name: user.name, email: user.email, role: user.role }}
        isOwner={isOwner}
        team={team}
        site={{
          phoneDisplay: overrides.phoneDisplay ?? "",
          email: overrides.email ?? "",
          hours: overrides.hours ?? "",
          hoursShort: overrides.hoursShort ?? "",
          serviceSummary: overrides.serviceSummary ?? "",
          announcement: overrides.announcement ?? "",
        }}
        defaults={{
          phoneDisplay: DEFAULT_CONTACT.phoneDisplay,
          email: DEFAULT_CONTACT.email,
          hours: DEFAULT_CONTACT.hours,
          hoursShort: DEFAULT_CONTACT.hoursShort,
          serviceSummary: DEFAULT_CONTACT.serviceSummary,
        }}
        leadEmails={((notif[0]?.value as { leadEmails?: string } | undefined)?.leadEmails) ?? ""}
        emailConfigured={Boolean(process.env.RESEND_API_KEY)}
      />
    </>
  );
}
