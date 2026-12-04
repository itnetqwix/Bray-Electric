"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Gauge,
  MapPin,
  MessageSquare,
  MousePointerClick,
  PhoneCall,
  ScrollText,
  Users,
} from "lucide-react";
import type { ComputedDashboardMetrics } from "@/lib/analytics/metrics";
import type { AnalyticsEventName } from "@/lib/analytics/schema";
import { downloadText, toCsv } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Card, PageHeader, btn, inputCls } from "./ui";

const EVENT_FILTERS: Array<{ value: "all" | AnalyticsEventName; label: string }> = [
  { value: "all", label: "All events" },
  { value: "page_view", label: "Page views" },
  { value: "phone_call_click", label: "Phone calls" },
  { value: "estimate_submit", label: "Estimate submits" },
  { value: "service_interest", label: "Service interest" },
  { value: "service_area_check", label: "Area checks" },
  { value: "form_start", label: "Form starts" },
  { value: "popup_shown", label: "Popup shown" },
  { value: "popup_submitted", label: "Popup requests" },
  { value: "popup_dismissed", label: "Popup dismissed" },
  { value: "scroll_depth", label: "Scroll depth" },
  { value: "cta_click", label: "CTA clicks" },
];

function Bar({ percent, className }: { percent: number; className?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#E9E9E9]">
      <div className={cn("h-full rounded-full bg-[#E86439]", className)} style={{ width: `${Math.max(percent, 6)}%` }} />
    </div>
  );
}

export function AnalyticsView({
  metrics,
  days,
  ranges,
  truncated,
}: {
  metrics: ComputedDashboardMetrics;
  days: number;
  ranges: number[];
  truncated: boolean;
}) {
  const [filter, setFilter] = useState<"all" | AnalyticsEventName>("all");
  const events = useMemo(
    () => (filter === "all" ? metrics.recentEvents : metrics.recentEvents.filter((e) => e.name === filter)),
    [metrics.recentEvents, filter]
  );

  const kpis = [
    { label: "Sessions", value: metrics.uniqueSessions, sub: "Unique visitors", icon: Users },
    { label: "Page views", value: metrics.pageViews, sub: "Public pages", icon: BarChart3 },
    { label: "Call clicks", value: metrics.phoneCalls, sub: "Tap-to-call", icon: PhoneCall },
    { label: "Estimates", value: metrics.estimateSubmits, sub: "Form completions", icon: CheckCircle2 },
    { label: "Conv. rate", value: `${metrics.conversionRate}%`, sub: "Sessions that converted", icon: MousePointerClick },
    {
      label: "Popup",
      value: `${metrics.popupConversion}%`,
      sub: `${metrics.popupSubmitted} of ${metrics.popupShown} shown`,
      icon: MessageSquare,
    },
    { label: "Avg scroll", value: `${metrics.avgScrollDepth}%`, sub: "Page depth", icon: ScrollText },
  ];

  const exportCsv = () =>
    downloadText(
      `bray-events-${days}d.csv`,
      toCsv(
        metrics.recentEvents.map((e) => ({
          time: new Date(e.timestamp).toISOString(),
          event: e.name,
          path: e.path,
          device: e.device,
          source: e.source,
          medium: e.medium,
          session: e.sessionId,
          properties: JSON.stringify(e.properties),
        }))
      )
    );

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Real visitor behaviour on the public site: traffic, what people click, and how many become leads."
        actions={
          <>
            <div role="group" aria-label="Date range" className="inline-flex rounded-lg border border-[#D4D8DC] bg-white p-1">
              {ranges.map((r) => (
                <Link
                  key={r}
                  href={`/analytics?range=${r}`}
                  aria-current={r === days ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-md px-3 text-xs font-bold",
                    r === days ? "bg-[#231F20] text-white" : "text-[#5C6268] hover:text-[#231F20]"
                  )}
                >
                  {r} days
                </Link>
              ))}
            </div>
            <button type="button" onClick={exportCsv} className={btn.secondary}>
              <Download className="h-4 w-4" /> Export events
            </button>
          </>
        }
      />

      {truncated && (
        <p className="mb-4 rounded-lg bg-[#FFF8E1] px-4 py-2.5 text-sm font-semibold text-[#8A6100]">
          This range has a very large number of events. Showing the most recent 30,000.
        </p>
      )}

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {kpis.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#E2E4E6] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">{label}</span>
              <span className="rounded-md bg-[#FFF3EE] p-1.5 text-[#E86439]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2.5 font-mono text-2xl font-extrabold">{value}</p>
            <p className="mt-1 text-[11px] text-[#5C6268]">{sub}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display-brand text-lg text-[#196C2B]">Conversion funnel</h2>
              <p className="mt-1 text-xs text-[#5C6268]">From arrival to a call, email or estimate request</p>
            </div>
            <span className="rounded-full bg-[#ECF6EE] px-3 py-1 text-xs font-bold text-[#196C2B]">
              {metrics.totalConversions} actions
            </span>
          </div>
          <div className="mt-5 space-y-4">
            {metrics.funnel.map((step, i) => (
              <div key={step.label}>
                <div className="flex justify-between gap-3 text-xs font-bold">
                  <span>
                    {i + 1}. {step.label}
                  </span>
                  <span className="font-mono">
                    {step.count} <span className="font-sans text-[#5C6268]">({step.conversionFromStart}%)</span>
                  </span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#E9E9E9]">
                  <div
                    className={cn("h-full rounded-full", ["bg-[#231F20]", "bg-[#196C2B]", "bg-[#E86439]", "bg-[#61CE70]"][i])}
                    style={{ width: `${Math.max(step.conversionFromStart, step.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <h2 className="font-display-brand text-lg text-[#196C2B]">Service demand</h2>
          <p className="mt-1 text-xs text-[#5C6268]">Most-clicked services</p>
          <div className="mt-4 space-y-3">
            {metrics.serviceDemand.length === 0 && <p className="py-6 text-center text-xs text-[#5C6268]">No service clicks yet.</p>}
            {metrics.serviceDemand.slice(0, 7).map((s) => (
              <div key={s.label}>
                <div className="flex justify-between gap-2 text-xs">
                  <span className="truncate font-bold">{s.label}</span>
                  <span className="font-mono font-bold">
                    {s.count} ({s.percent}%)
                  </span>
                </div>
                <Bar percent={s.percent} className={s.meta === "commercial" ? "bg-[#196C2B]" : undefined} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Top pages</h2>
          <div className="mt-4 space-y-3">
            {metrics.topPages.length === 0 && <p className="py-6 text-center text-xs text-[#5C6268]">No page views yet.</p>}
            {metrics.topPages.map((p) => (
              <div key={p.label}>
                <div className="flex justify-between text-xs">
                  <span className="font-bold">{p.label}</span>
                  <span className="font-mono text-[#5C6268]">
                    {p.count} ({p.percent}%)
                  </span>
                </div>
                <Bar percent={p.percent} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Service area lookups</h2>
          <p className="mt-1 text-xs text-[#5C6268]">Communities people checked</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {metrics.topCommunities.length === 0 && <p className="w-full py-6 text-center text-xs text-[#5C6268]">No lookups yet.</p>}
            {metrics.topCommunities.map((c) => (
              <span
                key={c.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#196C2B]/25 bg-[#ECF6EE] px-3 py-1.5 text-xs font-bold text-[#196C2B]"
              >
                <MapPin className="h-3 w-3 text-[#E86439]" aria-hidden="true" />
                {c.label}
                <span className="rounded-full bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#231F20]">{c.count}</span>
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Devices and channels</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {metrics.deviceSplit.map((d) => (
              <div key={d.label} className="rounded-lg border border-[#E2E4E6] bg-[#F7F7F7] p-2.5 text-center">
                <p className="text-[11px] font-bold text-[#5C6268]">{d.label}</p>
                <p className="mt-0.5 font-mono text-base font-extrabold">{d.percent}%</p>
              </div>
            ))}
          </div>
          <ul className="mt-4 space-y-1.5 text-xs">
            {metrics.sourceSplit.slice(0, 6).map((s) => (
              <li key={s.label} className="flex justify-between gap-2">
                <span className="truncate font-semibold">{s.label}</span>
                <span className="font-mono text-[#5C6268]">
                  {s.count} ({s.percent}%)
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-[#E86439]" aria-hidden="true" />
          <h2 className="font-display-brand text-lg text-[#196C2B]">Core Web Vitals (latest real-visitor reading)</h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {metrics.vitals.map((v) => (
            <div key={v.name} className="rounded-xl border border-[#E2E4E6] bg-[#FDFDFD] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-extrabold">{v.name}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase",
                    v.rating === "good"
                      ? "bg-[#ECF6EE] text-[#196C2B]"
                      : v.rating === "needs-improvement"
                        ? "bg-[#FFF3EE] text-[#E86439]"
                        : v.rating === "poor"
                          ? "bg-red-100 text-red-700"
                          : "bg-[#E9E9E9] text-[#5C6268]"
                  )}
                >
                  {v.rating}
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold">{v.value !== null ? `${v.value}${v.unit}` : "-"}</p>
              <p className="mt-1 text-[11px] font-medium text-[#5C6268]">{v.label}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#777777]">Target: {v.threshold}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#E86439]" aria-hidden="true" />
            <h2 className="font-display-brand text-lg text-[#196C2B]">Recent events</h2>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            aria-label="Filter events"
            className={cn(inputCls, "sm:w-48")}
          >
            {EVENT_FILTERS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 max-h-[28rem] divide-y divide-[#EEF0F1] overflow-y-auto">
          {events.length === 0 && <p className="py-10 text-center text-xs text-[#5C6268]">No events match this filter.</p>}
          {events.map((ev) => (
            <div key={ev.id} className="py-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#FFF3EE] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E86439]">{ev.name}</span>
                  <span className="font-mono text-[11px] font-semibold">{ev.path}</span>
                </div>
                <span className="font-mono text-[10px] text-[#777777]" suppressHydrationWarning>
                  {ev.device} · {new Date(ev.timestamp).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </span>
              </div>
              {Object.keys(ev.properties).length > 0 && (
                <pre className="mt-1.5 overflow-x-auto rounded bg-[#F7F7F7] px-2.5 py-1.5 font-mono text-[11px] text-[#333333]">
                  {JSON.stringify(ev.properties)}
                </pre>
              )}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
