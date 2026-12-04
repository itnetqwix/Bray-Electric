const SESSION_KEY = "bray_electric_session_id_v1";
const ATTR_KEY = "bray_electric_attribution_v1";

export interface Attribution {
  source: string;
  medium: string;
  campaign?: string;
  landingPath: string;
}

export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr-session";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `sess-mem-${Date.now().toString(36)}`;
  }
}

function detect(): Attribution {
  const landingPath = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source");
  if (utmSource) {
    return {
      source: utmSource.toLowerCase().slice(0, 60),
      medium: (params.get("utm_medium") || "campaign").toLowerCase().slice(0, 60),
      campaign: params.get("utm_campaign")?.slice(0, 80) || undefined,
      landingPath,
    };
  }
  const ref = document.referrer;
  if (ref) {
    try {
      const host = new URL(ref).hostname.toLowerCase();
      if (host.includes("google")) return { source: "google", medium: "organic", landingPath };
      if (host.includes("facebook")) return { source: "facebook", medium: "social", landingPath };
      if (host.includes("linkedin")) return { source: "linkedin", medium: "social", landingPath };
      if (!host.includes(window.location.hostname)) {
        return { source: host.slice(0, 60), medium: "referral", landingPath };
      }
    } catch {
      // ignore malformed referrer
    }
  }
  return { source: "direct", medium: "none", landingPath };
}

/** First-touch attribution, remembered for the whole browser session. */
export function getAttribution(): Attribution {
  if (typeof window === "undefined") return { source: "direct", medium: "none", landingPath: "/" };
  try {
    const stored = window.sessionStorage.getItem(ATTR_KEY);
    if (stored) return JSON.parse(stored) as Attribution;
    const fresh = detect();
    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return detect();
  }
}
