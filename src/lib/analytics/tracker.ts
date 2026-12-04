import { forwardToExternalAdapters, forwardVitalToExternalAdapters } from "./adapters";
import { getAttribution, getOrCreateSessionId } from "./session";
import type {
  AnalyticsEvent,
  AnalyticsEventName,
  DeviceCategory,
  WebVitalRecord,
} from "./schema";

const ENDPOINT = "/api/events";
const FLUSH_DELAY_MS = 2500;
const MAX_BATCH = 40;

let eventQueue: AnalyticsEvent[] = [];
const vitalQueue: WebVitalRecord[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let lifecycleBound = false;

export function detectDeviceCategory(): DeviceCategory {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function flush(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (typeof window === "undefined") return;
  if (eventQueue.length === 0 && vitalQueue.length === 0) return;

  const events = eventQueue.slice(0, MAX_BATCH);
  eventQueue = eventQueue.slice(MAX_BATCH);
  const vitals = vitalQueue.splice(0, 20);
  const body = JSON.stringify({ events, vitals });

  try {
    const blob = new Blob([body], { type: "application/json" });
    if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
      void fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // Analytics must never break the page
  }

  if (eventQueue.length > 0 || vitalQueue.length > 0) schedule();
}

function schedule(): void {
  if (timer || typeof window === "undefined") return;
  if (!lifecycleBound) {
    lifecycleBound = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("pagehide", flush);
  }
  timer = setTimeout(flush, FLUSH_DELAY_MS);
}

export function trackEvent(
  name: AnalyticsEventName,
  properties: Record<string, string | number | boolean | undefined> = {},
  explicitPath?: string
): AnalyticsEvent | null {
  if (typeof window === "undefined") return null;
  const attr = getAttribution();
  const event: AnalyticsEvent = {
    id: `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    timestamp: Date.now(),
    sessionId: getOrCreateSessionId(),
    path: explicitPath ?? window.location.pathname,
    device: detectDeviceCategory(),
    source: attr.source,
    medium: attr.medium,
    campaign: attr.campaign,
    properties,
  };

  forwardToExternalAdapters(event);
  eventQueue.push(event);
  if (eventQueue.length >= MAX_BATCH) flush();
  else schedule();
  return event;
}

export function recordWebVital(
  vital: Omit<WebVitalRecord, "id" | "timestamp" | "path">
): void {
  if (typeof window === "undefined") return;
  const record: WebVitalRecord = {
    id: `vit-${vital.name}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: vital.name,
    value: vital.value,
    rating: vital.rating,
    path: window.location.pathname,
    timestamp: Date.now(),
  };
  forwardVitalToExternalAdapters(record);
  vitalQueue.push(record);
  schedule();
}
