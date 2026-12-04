"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/analytics/tracker";
import { initWebVitalsCollection } from "@/lib/analytics/vitals";

function AnalyticsTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRoute = useRef<string>("");

  // Initialize Core Web Vitals once on client mount
  useEffect(() => {
    initWebVitalsCollection();
  }, []);

  // Track App Router page views
  useEffect(() => {
    const query = searchParams?.toString();
    const routeKey = query ? `${pathname}?${query}` : pathname;
    if (lastTrackedRoute.current === routeKey) return;
    lastTrackedRoute.current = routeKey;

    trackEvent(
      "page_view",
      {
        title: typeof document !== "undefined" ? document.title : pathname,
        query: query || undefined,
      },
      pathname
    );
  }, [pathname, searchParams]);

  // Track scroll depth milestones (25%, 50%, 75%, 100%) per page
  useEffect(() => {
    const fired = new Set<number>();
    let ticking = false;

    const checkScroll = () => {
      ticking = false;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 120) return;
      const pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));

      for (const milestone of [25, 50, 75, 100]) {
        if (pct >= milestone && !fired.has(milestone)) {
          fired.add(milestone);
          trackEvent("scroll_depth", { percent: milestone }, pathname);
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(checkScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <AnalyticsTrackerInner />
      </Suspense>
      {children}
    </>
  );
}
