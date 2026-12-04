import type {
  AnalyticsEvent,
  DeviceCategory,
  WebVitalName,
  WebVitalRating,
  WebVitalRecord,
} from "./schema";

export interface FunnelStep {
  label: string;
  count: number;
  conversionFromStart: number;
}

export interface CountEntry {
  label: string;
  count: number;
  percent: number;
  meta?: string;
}

export interface VitalSummary {
  name: WebVitalName;
  label: string;
  unit: string;
  value: number | null;
  rating: WebVitalRating | "pending";
  threshold: string;
}

export interface ComputedDashboardMetrics {
  totalEvents: number;
  uniqueSessions: number;
  pageViews: number;
  phoneCalls: number;
  emailClicks: number;
  estimateSubmits: number;
  popupShown: number;
  popupSubmitted: number;
  popupConversion: number; // percent of popups shown that became a request
  totalConversions: number;
  conversionRate: number;
  avgScrollDepth: number;
  funnel: FunnelStep[];
  topPages: CountEntry[];
  serviceDemand: CountEntry[];
  topCommunities: CountEntry[];
  deviceSplit: CountEntry[];
  sourceSplit: CountEntry[];
  vitals: VitalSummary[];
  recentEvents: AnalyticsEvent[];
}

const PAGE_LABELS: Record<string, string> = {
  "/": "Home",
  "/about": "About Bray Electric",
  "/residential-electrician-naples-fl": "Residential Services",
  "/commercial-electrician-florida-bray-electric-llc": "Commercial Services",
  "/contact": "Contact & Estimate",
};

const VITAL_META: Record<WebVitalName, { label: string; unit: string; threshold: string }> = {
  LCP: { label: "Largest Contentful Paint", unit: "ms", threshold: "<= 2500ms" },
  INP: { label: "Interaction to Next Paint", unit: "ms", threshold: "<= 200ms" },
  CLS: { label: "Cumulative Layout Shift", unit: "", threshold: "<= 0.10" },
  FCP: { label: "First Contentful Paint", unit: "ms", threshold: "<= 1800ms" },
  TTFB: { label: "Time to First Byte", unit: "ms", threshold: "<= 800ms" },
};

function toSortedEntries(
  counts: Map<string, { count: number; meta?: string }>,
  total: number
): CountEntry[] {
  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([label, info]) => ({
      label,
      count: info.count,
      percent: total > 0 ? Math.round((info.count / total) * 100) : 0,
      meta: info.meta,
    }));
}

export function computeDashboardMetrics(
  events: AnalyticsEvent[],
  vitalsPool: WebVitalRecord[]
): ComputedDashboardMetrics {
  const marketingEvents = events;

  const sessionSet = new Set<string>();
  const serviceEngagedSessions = new Set<string>();
  const contactOrFormSessions = new Set<string>();
  const convertedSessions = new Set<string>();

  const sessionMaxScroll = new Map<string, number>();
  const pageCounts = new Map<string, { count: number; meta?: string }>();
  const serviceCounts = new Map<string, { count: number; meta?: string }>();
  const communityCounts = new Map<string, { count: number; meta?: string }>();
  const deviceSessions = new Map<DeviceCategory, Set<string>>([
    ["mobile", new Set()],
    ["desktop", new Set()],
    ["tablet", new Set()],
  ]);
  const sourceSessions = new Map<string, Set<string>>();

  let pageViews = 0;
  let phoneCalls = 0;
  let emailClicks = 0;
  let estimateSubmits = 0;
  let popupShown = 0;
  let popupSubmitted = 0;

  for (const ev of marketingEvents) {
    sessionSet.add(ev.sessionId);
    deviceSessions.get(ev.device)?.add(ev.sessionId);

    const srcKey = ev.medium && ev.medium !== "none" ? `${ev.source} / ${ev.medium}` : ev.source;
    if (!sourceSessions.has(srcKey)) sourceSessions.set(srcKey, new Set());
    sourceSessions.get(srcKey)?.add(ev.sessionId);

    if (ev.name === "page_view") {
      pageViews++;
      const label = PAGE_LABELS[ev.path] || ev.path;
      const prev = pageCounts.get(label);
      pageCounts.set(label, { count: (prev?.count || 0) + 1, meta: ev.path });

      if (
        ev.path === "/residential-electrician-naples-fl" ||
        ev.path === "/commercial-electrician-florida-bray-electric-llc"
      ) {
        serviceEngagedSessions.add(ev.sessionId);
      }
      if (ev.path === "/contact") {
        contactOrFormSessions.add(ev.sessionId);
      }
    }

    if (ev.name === "scroll_depth") {
      const pct = Number(ev.properties.percent || 0);
      const existing = sessionMaxScroll.get(ev.sessionId) || 0;
      if (pct > existing) sessionMaxScroll.set(ev.sessionId, pct);
    }

    if (ev.name === "service_interest") {
      serviceEngagedSessions.add(ev.sessionId);
      const label = String(ev.properties.serviceLabel || ev.properties.serviceId || "General");
      const pType = String(ev.properties.projectType || "residential");
      const prev = serviceCounts.get(label);
      serviceCounts.set(label, { count: (prev?.count || 0) + 1, meta: pType });
    }

    if (ev.name === "service_area_check") {
      serviceEngagedSessions.add(ev.sessionId);
      const area = String(ev.properties.community || "");
      if (area) {
        const prev = communityCounts.get(area);
        communityCounts.set(area, { count: (prev?.count || 0) + 1 });
      }
    }

    if (ev.name === "form_start" || ev.name === "form_step_complete") {
      contactOrFormSessions.add(ev.sessionId);
    }

    if (ev.name === "phone_call_click") {
      phoneCalls++;
      convertedSessions.add(ev.sessionId);
    }

    if (ev.name === "email_click") {
      emailClicks++;
      convertedSessions.add(ev.sessionId);
    }

    if (ev.name === "popup_shown") popupShown++;
    if (ev.name === "popup_submitted") popupSubmitted++;

    if (ev.name === "estimate_submit") {
      estimateSubmits++;
      contactOrFormSessions.add(ev.sessionId);
      convertedSessions.add(ev.sessionId);
    }
  }

  const uniqueSessions = sessionSet.size;
  const totalConversions = phoneCalls + estimateSubmits + emailClicks;
  const conversionRate =
    uniqueSessions > 0
      ? Number(((convertedSessions.size / uniqueSessions) * 100).toFixed(1))
      : 0;

  const scrollValues = Array.from(sessionMaxScroll.values());
  const avgScrollDepth =
    scrollValues.length > 0
      ? Math.round(scrollValues.reduce((a, b) => a + b, 0) / scrollValues.length)
      : 0;

  const funnelBase = Math.max(uniqueSessions, 1);
  const funnel: FunnelStep[] = [
    {
      label: "Site Visitors (Sessions)",
      count: uniqueSessions,
      conversionFromStart: uniqueSessions > 0 ? 100 : 0,
    },
    {
      label: "Engaged with Residential / Commercial Services",
      count: serviceEngagedSessions.size,
      conversionFromStart: uniqueSessions > 0 ? Math.round((serviceEngagedSessions.size / funnelBase) * 100) : 0,
    },
    {
      label: "Opened Contact / Estimate Flow",
      count: contactOrFormSessions.size,
      conversionFromStart: uniqueSessions > 0 ? Math.round((contactOrFormSessions.size / funnelBase) * 100) : 0,
    },
    {
      label: "Converted (Call Click, Email, or Estimate Submitted)",
      count: convertedSessions.size,
      conversionFromStart: uniqueSessions > 0 ? Math.round((convertedSessions.size / funnelBase) * 100) : 0,
    },
  ];

  const totalServiceClicks = Array.from(serviceCounts.values()).reduce((a, b) => a + b.count, 0);
  const totalCommunityChecks = Array.from(communityCounts.values()).reduce((a, b) => a + b.count, 0);

  const deviceMap = new Map<string, { count: number }>();
  for (const [dev, set] of deviceSessions.entries()) {
    deviceMap.set(dev.charAt(0).toUpperCase() + dev.slice(1), { count: set.size });
  }

  const sourceMap = new Map<string, { count: number }>();
  for (const [src, set] of sourceSessions.entries()) {
    sourceMap.set(src, { count: set.size });
  }

  // Latest recorded value for each vital
  const vitals: VitalSummary[] = (["LCP", "INP", "CLS", "FCP", "TTFB"] as WebVitalName[]).map(
    (name) => {
      const matches = vitalsPool.filter((v) => v.name === name).sort((x, y) => x.timestamp - y.timestamp);
      const chosen = matches.length > 0 ? matches[matches.length - 1] : undefined;
      return {
        name,
        label: VITAL_META[name].label,
        unit: VITAL_META[name].unit,
        threshold: VITAL_META[name].threshold,
        value: chosen ? chosen.value : null,
        rating: chosen ? chosen.rating : "pending",
      };
    }
  );

  return {
    totalEvents: events.length,
    uniqueSessions,
    pageViews,
    phoneCalls,
    emailClicks,
    estimateSubmits,
    popupShown,
    popupSubmitted,
    popupConversion: popupShown > 0 ? Number(((popupSubmitted / popupShown) * 100).toFixed(1)) : 0,
    totalConversions,
    conversionRate,
    avgScrollDepth,
    funnel,
    topPages: toSortedEntries(pageCounts, pageViews),
    serviceDemand: toSortedEntries(serviceCounts, totalServiceClicks),
    topCommunities: toSortedEntries(communityCounts, totalCommunityChecks),
    deviceSplit: toSortedEntries(deviceMap, uniqueSessions),
    sourceSplit: toSortedEntries(sourceMap, uniqueSessions),
    vitals,
    recentEvents: [...events].sort((a, b) => b.timestamp - a.timestamp).slice(0, 60),
  };
}
