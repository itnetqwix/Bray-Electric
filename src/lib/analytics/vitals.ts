import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";
import type { WebVitalName, WebVitalRating } from "./schema";
import { recordWebVital } from "./tracker";

let initialized = false;

function normalizeRating(rating: Metric["rating"]): WebVitalRating {
  if (rating === "good" || rating === "needs-improvement" || rating === "poor") {
    return rating;
  }
  return "good";
}

function handleMetric(name: WebVitalName) {
  return (metric: Metric) => {
    recordWebVital({
      name,
      value: name === "CLS" ? Number(metric.value.toFixed(3)) : Math.round(metric.value),
      rating: normalizeRating(metric.rating),
    });
  };
}

export function initWebVitalsCollection(): void {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  try {
    onLCP(handleMetric("LCP"));
    onINP(handleMetric("INP"));
    onCLS(handleMetric("CLS"));
    onFCP(handleMetric("FCP"));
    onTTFB(handleMetric("TTFB"));
  } catch {
    // Gracefully skip if browser lacks PerformanceObserver support
  }
}
