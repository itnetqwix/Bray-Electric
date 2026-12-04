import type { AnalyticsEvent, WebVitalRecord } from "./schema";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
    posthog?: {
      capture: (eventName: string, properties?: Record<string, unknown>) => void;
    };
  }
}

/**
 * Plug-and-play external analytics adapters.
 * When NEXT_PUBLIC_GA_MEASUREMENT_ID / GTM / PostHog are injected in production,
 * every typed event automatically forwards without changing any UI component.
 */
export function forwardToExternalAdapters(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;

  const payload = {
    event_category: "bray_electric",
    page_path: event.path,
    device_category: event.device,
    session_id: event.sessionId,
    traffic_source: event.source,
    ...event.properties,
  };

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", event.name, payload);
    }
  } catch {
    // Never allow third-party scripts to break user flows
  }

  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: event.name,
        ...payload,
      });
    }
  } catch {
    // noop
  }

  try {
    if (window.posthog && typeof window.posthog.capture === "function") {
      window.posthog.capture(event.name, payload);
    }
  } catch {
    // noop
  }
}

export function forwardVitalToExternalAdapters(vital: WebVitalRecord): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", vital.name, {
        event_category: "Web Vitals",
        value: Math.round(vital.name === "CLS" ? vital.value * 1000 : vital.value),
        metric_rating: vital.rating,
        page_path: vital.path,
        non_interaction: true,
      });
    }
  } catch {
    // noop
  }
}
