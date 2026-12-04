import { getAttribution } from "@/lib/analytics/session";
import { markPopupDone } from "@/lib/popup";
import { trackEvent } from "@/lib/analytics/tracker";

export interface LeadPayload {
  projectType: "residential" | "commercial";
  service: string;
  serviceLabel: string;
  city: string;
  timeline: string;
  notes: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  urgent: boolean;
  website?: string; // honeypot
  placement?: "form" | "popup";
}

export type SubmitLeadResult = { ok: true; ref: string } | { ok: false; error: string };

export async function submitLead(payload: LeadPayload): Promise<SubmitLeadResult> {
  const { serviceLabel, ...rest } = payload;
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rest, attribution: getAttribution() }),
    });
    const data = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
    if (!res.ok || !data.ref) {
      return { ok: false, error: data.error ?? "Something went wrong. Please call us instead." };
    }
    markPopupDone();
    trackEvent("estimate_submit", {
      projectType: payload.projectType,
      serviceId: payload.service,
      serviceLabel,
      city: payload.city,
      timeline: payload.timeline,
      urgent: payload.urgent,
    });
    return { ok: true, ref: data.ref };
  } catch {
    return { ok: false, error: "Network problem. Please try again or call us." };
  }
}
