import type { Metadata } from "next";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { getLeadDetail, listLeads, listTeam } from "@/lib/admin/queries";
import { LeadsClient } from "@/components/admin/LeadsClient";

export const metadata: Metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string }>;
}) {
  const user = await requireUser();
  const { lead } = await searchParams;
  const leadId = z.uuid().safeParse(lead).success ? lead : undefined;
  const [leads, team, detail] = await Promise.all([
    listLeads(),
    listTeam(),
    leadId ? getLeadDetail(leadId) : Promise.resolve(null),
  ]);
  return <LeadsClient leads={leads} team={team} detail={detail} isOwner={user.role === "owner"} />;
}
