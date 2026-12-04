import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { computeDashboardMetrics } from "@/lib/analytics/metrics";
import { getAnalyticsData } from "@/lib/admin/stats";
import { AnalyticsView } from "@/components/admin/AnalyticsView";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  await requireUser();
  const { range } = await searchParams;
  const days = RANGES.find((r) => String(r) === range) ?? 30;
  const data = await getAnalyticsData(days);
  const metrics = computeDashboardMetrics(data.events, data.vitals);
  return <AnalyticsView metrics={metrics} days={days} ranges={[...RANGES]} truncated={data.truncated} />;
}
