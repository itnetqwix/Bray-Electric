import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  Clock,
  Radio,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { LEAD_STATUSES } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { LEAD_STATUS_META } from "@/lib/admin/constants";
import { listOpenTasks } from "@/lib/admin/queries";
import { getOverviewStats } from "@/lib/admin/stats";
import { formatMoney, timeAgo } from "@/lib/format";
import { Card, PageHeader } from "@/components/admin/ui";
import { OverviewTasks } from "@/components/admin/OverviewTasks";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

function Delta({ current, previous }: { current: number; previous: number }) {
  if (previous === 0 && current === 0) return <span className="text-[#8A9096]">no change</span>;
  if (previous === 0) return <span className="font-bold text-[#196C2B]">new</span>;
  const pct = Math.round(((current - previous) / previous) * 100);
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-bold", up ? "text-[#196C2B]" : "text-[#B83E14]")}>
      <Icon className="h-3.5 w-3.5" />
      {Math.abs(pct)}% vs prior 30d
    </span>
  );
}

export default async function OverviewPage() {
  const user = await requireUser();
  const [stats, tasks] = await Promise.all([getOverviewStats(), listOpenTasks()]);
  const maxPerDay = Math.max(1, ...stats.perDay.map((d) => d.leads));
  const stageTotal = Math.max(1, LEAD_STATUSES.reduce((s, k) => s + (stats.stageCounts[k] ?? 0), 0));

  const kpis = [
    {
      label: "Leads (30 days)",
      value: stats.leads30,
      sub: <Delta current={stats.leads30} previous={stats.leadsPrev30} />,
      extra: `${stats.leadsToday} today · ${stats.leads7} this week`,
      icon: Users,
    },
    {
      label: "Visitor to lead",
      value: `${stats.conversionRate}%`,
      sub: <span className="text-[#5C6268]">{stats.sessions30} visitors in 30d</span>,
      icon: Target,
    },
    {
      label: "Avg. first response",
      value: stats.avgResponseHours === null ? "-" : stats.avgResponseHours < 1 ? `${Math.round(stats.avgResponseHours * 60)}m` : `${stats.avgResponseHours}h`,
      sub: <span className="text-[#5C6268]">goal: same business day</span>,
      icon: Clock,
    },
    {
      label: "Open pipeline",
      value: formatMoney(stats.pipelineCents),
      sub: <span className="text-[#5C6268]">new, contacted, estimate sent</span>,
      icon: TrendingUp,
    },
    {
      label: "Won (30 days)",
      value: formatMoney(stats.wonCents30),
      sub: <span className="text-[#5C6268]">{stats.wonCount30} job{stats.wonCount30 === 1 ? "" : "s"}</span>,
      icon: CircleDollarSign,
    },
    {
      label: "Live visitors",
      value: stats.liveVisitors,
      sub: <span className="text-[#5C6268]">active in last 5 min</span>,
      icon: Radio,
    },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Everything about your leads, customers and website traffic in one place."
      />

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map(({ label, value, sub, extra, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#E2E4E6] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">{label}</p>
              <span className="rounded-md bg-[#FFF3EE] p-1.5 text-[#E86439]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2.5 font-mono text-2xl font-extrabold">{value}</p>
            <p className="mt-1 text-[11px]">{sub}</p>
            {extra && <p className="mt-0.5 text-[11px] text-[#5C6268]">{extra}</p>}
          </div>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h2 className="font-display-brand text-lg text-[#196C2B]">New leads, last 14 days</h2>
          <div className="mt-5 flex h-44 items-end gap-1.5" role="img" aria-label={`Leads per day: ${stats.perDay.map((d) => `${d.label} ${d.leads}`).join(", ")}`}>
            {stats.perDay.map((d) => (
              <div key={d.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-[#231F20] opacity-0 group-hover:opacity-100">{d.leads}</span>
                <div
                  className={cn("w-full rounded-t-md", d.leads > 0 ? "bg-[#E86439]" : "bg-[#E9E9E9]")}
                  style={{ height: `${Math.max(4, (d.leads / maxPerDay) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            {stats.perDay.map((d, i) => (
              <span key={d.date} className="flex-1 text-center text-[10px] text-[#8A9096]">
                {i % 2 === 0 ? d.label.replace(" ", "\u00a0") : ""}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display-brand text-lg text-[#196C2B]">Needs a reply</h2>
            <Link href="/leads" className="text-xs font-bold text-[#E86439] hover:underline">
              All leads
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-[#EEF0F1]">
            {stats.needsAttention.length === 0 && (
              <li className="py-6 text-center text-sm text-[#5C6268]">You are all caught up.</li>
            )}
            {stats.needsAttention.map((l) => (
              <li key={l.id}>
                <Link href={`/leads?lead=${l.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-[#E86439]">
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 truncate text-sm font-extrabold">
                      {l.name}
                      {l.urgent && <Zap className="h-3.5 w-3.5 text-[#B83E14]" aria-label="Urgent" />}
                    </span>
                    <span className="block truncate text-xs text-[#5C6268]">{l.serviceLabel}</span>
                  </span>
                  <span className="shrink-0 text-[11px] font-bold text-[#B83E14]" suppressHydrationWarning>
                    {timeAgo(l.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-4">
        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Pipeline</h2>
          <ul className="mt-4 space-y-3">
            {LEAD_STATUSES.map((s) => {
              const n = stats.stageCounts[s] ?? 0;
              return (
                <li key={s}>
                  <div className="flex justify-between text-xs font-bold">
                    <span>{LEAD_STATUS_META[s].label}</span>
                    <span className="font-mono">{n}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E9E9E9]">
                    <div className={cn("h-full rounded-full", LEAD_STATUS_META[s].dot)} style={{ width: `${Math.max(n > 0 ? 6 : 0, (n / stageTotal) * 100)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Where visitors come from</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {stats.topSources.length === 0 && <li className="text-[#5C6268]">No traffic recorded yet.</li>}
            {stats.topSources.map((s) => (
              <li key={s.label} className="flex justify-between gap-2">
                <span className="truncate font-semibold">{s.label}</span>
                <span className="font-mono text-[#5C6268]">{s.count}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Top pages</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {stats.topPages.length === 0 && <li className="text-[#5C6268]">No page views yet.</li>}
            {stats.topPages.map((p) => (
              <li key={p.label} className="flex justify-between gap-2">
                <span className="truncate font-mono text-xs font-semibold">{p.label}</span>
                <span className="font-mono text-[#5C6268]">{p.count}</span>
              </li>
            ))}
          </ul>
          <Link href="/analytics" className="mt-4 inline-block text-xs font-bold text-[#E86439] hover:underline">
            Full analytics
          </Link>
        </Card>

        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">To do</h2>
          <div className="mt-3">
            <OverviewTasks tasks={tasks} />
          </div>
        </Card>
      </div>
    </>
  );
}
