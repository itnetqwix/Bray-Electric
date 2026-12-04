export type DeviceCategory = "desktop" | "tablet" | "mobile";

export type AnalyticsEventName =
  | "page_view"
  | "scroll_depth"
  | "cta_click"
  | "phone_call_click"
  | "email_click"
  | "service_interest"
  | "service_area_check"
  | "form_start"
  | "form_step_complete"
  | "form_validation_error"
  | "estimate_submit"
  | "social_click"
  | "nav_click"
  | "popup_shown"
  | "popup_dismissed"
  | "popup_submitted";

export type WebVitalName = "LCP" | "INP" | "CLS" | "FCP" | "TTFB";
export type WebVitalRating = "good" | "needs-improvement" | "poor";

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventName;
  timestamp: number;
  sessionId: string;
  path: string;
  device: DeviceCategory;
  source: string;
  medium: string;
  campaign?: string;
  properties: Record<string, string | number | boolean | undefined>;
}

export interface WebVitalRecord {
  id: string;
  name: WebVitalName;
  value: number;
  rating: WebVitalRating;
  path: string;
  timestamp: number;
}
