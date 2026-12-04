import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import { events, getDb, leads, webVitals } from "@/db";
import type { AnalyticsEvent, WebVitalRecord } from "@/lib/analytics/schema";

const DAY = 24 * 60 * 60 * 1000;

export interface OverviewStats {
  leadsToday: number;
  leads7: number;
  leads30: number;
  leadsPrev30: number;
  sessions30: number;
  conversionRate: number; // leads / sessions, percent
  avgResponseHours: number | null;
  pipelineCents: number;
  wonCents30: number;
  wonCount30: number;
  liveVisitors: number;
  perDay: Array<{ date: string; label: string; leads: number }>;
  stageCounts: Record<string, number>;
  topSources: Array<{ label: string; count: number }>;
  topPages: Array<{ label: string; count: number }>;
  needsAttention: Array<{ id: string; name: string; serviceLabel: string; urgent: boolean; createdAt: Date; phone: string }>;
}

const ET = "America/New_York";

/** Midnight (Florida time) of today + offsetDays, as an absolute Date. */
function startOfDayET(offsetDays = 0): Date {
  const base = new Date(Date.now() + offsetDays * DAY);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: ET }).format(base);
  const hourFmt = new Intl.DateTimeFormat("en-US", { timeZone: ET, hour: "numeric", hourCycle: "h23" });
  for (const offset of ["-04:00", "-05:00"]) {
    const candidate = new Date(`${date}T00:00:00${offset}`);
    if (hourFmt.format(candidate) === "0") return candidate;
  }
  return new Date(`${date}T00:00:00-05:00`);
}

export async function getOverviewStats(): Promise<OverviewStats> {
  const db = getDb();
  const now = Date.now();
  const since7 = new Date(now - 7 * DAY);
  const since30 = new Date(now - 30 * DAY);
  const since60 = new Date(now - 60 * DAY);
  const today = startOfDayET();
  const fourteenAgo = startOfDayET(-13);

  const [
    [today_],
    [seven],
    [thirty],
    [prev],
    [sess],
    [resp],
    [pipeline],
    [won],
    [live],
    perDayRows,
    stageRows,
    sourceRows,
    pageRows,
    attention,
  ] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(leads).where(gte(leads.createdAt, today)),
    db.select({ n: sql<number>`count(*)::int` }).from(leads).where(gte(leads.createdAt, since7)),
    db.select({ n: sql<number>`count(*)::int` }).from(leads).where(gte(leads.createdAt, since30)),
    db.select({ n: sql<number>`count(*)::int` }).from(leads).where(and(gte(leads.createdAt, since60), lt(leads.createdAt, since30))),
    db
      .select({ n: sql<number>`count(distinct ${events.sessionId})::int` })
      .from(events)
      .where(gte(events.ts, since30)),
    db
      .select({
        h: sql<number | null>`avg(extract(epoch from (${leads.firstContactedAt} - ${leads.createdAt})) / 3600)::float`,
      })
      .from(leads)
      .where(and(gte(leads.createdAt, since30), isNotNull(leads.firstContactedAt))),
    db
      .select({ c: sql<number>`coalesce(sum(${leads.valueCents}), 0)::int` })
      .from(leads)
      .where(inArray(leads.status, ["new", "contacted", "estimate_sent"])),
    db
      .select({
        c: sql<number>`coalesce(sum(${leads.valueCents}), 0)::int`,
        n: sql<number>`count(*)::int`,
      })
      .from(leads)
      .where(and(eq(leads.status, "won"), gte(leads.updatedAt, since30))),
    db
      .select({ n: sql<number>`count(distinct ${events.sessionId})::int` })
      .from(events)
      .where(gte(events.ts, new Date(now - 5 * 60 * 1000))),
    db
      .select({
        d: sql<string>`to_char(${leads.createdAt} at time zone 'America/New_York', 'YYYY-MM-DD')`,
        n: sql<number>`count(*)::int`,
      })
      .from(leads)
      .where(gte(leads.createdAt, fourteenAgo))
      .groupBy(sql`1`),
    db
      .select({ s: leads.status, n: sql<number>`count(*)::int` })
      .from(leads)
      .groupBy(leads.status),
    db
      .select({
        label: sql<string>`case when ${events.medium} <> 'none' then ${events.source} || ' / ' || ${events.medium} else ${events.source} end`,
        n: sql<number>`count(distinct ${events.sessionId})::int`,
      })
      .from(events)
      .where(gte(events.ts, since30))
      .groupBy(sql`1`)
      .orderBy(desc(sql`2`))
      .limit(6),
    db
      .select({ label: events.path, n: sql<number>`count(*)::int` })
      .from(events)
      .where(and(gte(events.ts, since30), eq(events.name, "page_view")))
      .groupBy(events.path)
      .orderBy(desc(sql`2`))
      .limit(6),
    db
      .select({
        id: leads.id,
        name: leads.name,
        serviceLabel: leads.serviceLabel,
        urgent: leads.urgent,
        createdAt: leads.createdAt,
        phone: leads.phone,
      })
      .from(leads)
      .where(eq(leads.status, "new"))
      .orderBy(desc(leads.urgent), leads.createdAt)
      .limit(6),
  ]);

  const perDayMap = new Map(perDayRows.map((r) => [r.d, r.n]));
  const perDay: OverviewStats["perDay"] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(startOfDayET(-i).getTime() + 12 * 3600 * 1000);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(d);
    perDay.push({
      date: key,
      label: new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric" }).format(d),
      leads: perDayMap.get(key) ?? 0,
    });
  }

  return {
    leadsToday: today_.n,
    leads7: seven.n,
    leads30: thirty.n,
    leadsPrev30: prev.n,
    sessions30: sess.n,
    conversionRate: sess.n > 0 ? Number((Math.min(100, (thirty.n / sess.n) * 100)).toFixed(1)) : 0,
    avgResponseHours: resp.h === null ? null : Number(resp.h.toFixed(1)),
    pipelineCents: pipeline.c,
    wonCents30: won.c,
    wonCount30: won.n,
    liveVisitors: live.n,
    perDay,
    stageCounts: Object.fromEntries(stageRows.map((r) => [r.s, r.n])),
    topSources: sourceRows.map((r) => ({ label: r.label, count: r.n })),
    topPages: pageRows.map((r) => ({ label: r.label, count: r.n })),
    needsAttention: attention,
  };
}

/* -------------------------- Analytics page data -------------------------- */

const EVENT_LIMIT = 30000;

export async function getAnalyticsData(days: number): Promise<{
  events: AnalyticsEvent[];
  vitals: WebVitalRecord[];
  truncated: boolean;
}> {
  const db = getDb();
  const since = new Date(Date.now() - days * DAY);
  const [rows, vitalRows] = await Promise.all([
    db.select().from(events).where(gte(events.ts, since)).orderBy(desc(events.ts)).limit(EVENT_LIMIT + 1),
    db.select().from(webVitals).where(gte(webVitals.ts, since)).orderBy(desc(webVitals.ts)).limit(500),
  ]);
  const truncated = rows.length > EVENT_LIMIT;
  return {
    truncated,
    events: rows.slice(0, EVENT_LIMIT).map((r) => ({
      id: r.id,
      name: r.name as AnalyticsEvent["name"],
      timestamp: r.ts.getTime(),
      sessionId: r.sessionId,
      path: r.path,
      device: r.device as AnalyticsEvent["device"],
      source: r.source,
      medium: r.medium,
      campaign: r.campaign ?? undefined,
      properties: Object.fromEntries(
        Object.entries(r.properties ?? {}).filter(([, v]) => v !== null)
      ) as AnalyticsEvent["properties"],
    })),
    vitals: vitalRows.map((v) => ({
      id: v.id,
      name: v.name as WebVitalRecord["name"],
      value: v.value,
      rating: v.rating as WebVitalRecord["rating"],
      path: v.path,
      timestamp: v.ts.getTime(),
    })),
  };
}
