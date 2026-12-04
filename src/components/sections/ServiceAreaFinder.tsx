"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, CheckCircle2, MapPin, Search } from "lucide-react";
import { RESIDENTIAL_DATA, type ServiceCommunity } from "@/data/residential";
import { trackEvent } from "@/lib/analytics/tracker";
import { cn } from "@/lib/cn";
import { DURATION, EASE, SPRING } from "@/lib/motion";
import { useSiteContact } from "@/components/layout/SiteContactProvider";

export function ServiceAreaFinder() {
  const contact = useSiteContact();
  const [query, setQuery] = useState("");
  const [countyFilter, setCountyFilter] = useState<"All" | "Collier County" | "Lee County">("All");
  const [selected, setSelected] = useState<ServiceCommunity | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESIDENTIAL_DATA.serviceArea.communities.filter((c) => {
      const matchesCounty = countyFilter === "All" || c.county === countyFilter;
      const matchesText =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.county.toLowerCase().includes(q) ||
        c.zipHint.toLowerCase().includes(q);
      return matchesCounty && matchesText;
    });
  }, [query, countyFilter]);

  const handleSelect = (community: ServiceCommunity) => {
    setSelected(community);
    trackEvent("service_area_check", {
      community: community.name,
      county: community.county,
      matched: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Search + County Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or ZIP (e.g., Naples, Estero, 33928)..."
            aria-label="Filter Southwest Florida residential service areas"
            className="h-12 w-full rounded-lg border border-white/25 bg-white/10 pl-10 pr-4 text-sm font-medium text-white placeholder:text-white/65 focus:border-white focus:bg-white/15 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by county">
          {(["All", "Collier County", "Lee County"] as const).map((county) => (
            <button
              key={county}
              type="button"
              onClick={() => setCountyFilter(county)}
              className={cn(
                "min-h-[40px] rounded-full px-4 text-xs font-bold uppercase tracking-wider transition-colors",
                countyFilter === county
                  ? "bg-[#E86439] text-white shadow-sm"
                  : "border border-white/25 bg-white/10 text-white/90 hover:bg-white/20"
              )}
            >
              {county}
            </button>
          ))}
        </div>
      </div>

      {/* 16 Communities Grid */}
      <LayoutGroup>
      <motion.div layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
        {filtered.map((community) => {
          const isSelected = selected?.name === community.name;
          return (
            <motion.button
              layout
              key={community.name}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={SPRING}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => handleSelect(community)}
              className={cn(
                "group flex flex-col items-start rounded-lg border p-3.5 text-left transition-all",
                isSelected
                  ? "border-white bg-white text-[#231F20] shadow-lg"
                  : "border-white/20 bg-white/10 text-white hover:border-white/60 hover:bg-white/15"
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                  <MapPin
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      isSelected ? "text-[#E86439]" : "text-[#61CE70]"
                    )}
                    aria-hidden="true"
                  />
                  {community.name}
                </span>
              </div>
              <span
                className={cn(
                  "mt-1 text-[11px] font-medium",
                  isSelected ? "text-[#5C6268]" : "text-white/70"
                )}
              >
                {community.county} · {community.zipHint}
              </span>
            </motion.button>
          );
        })}
        </AnimatePresence>
      </motion.div>
      </LayoutGroup>

      {filtered.length === 0 && (
        <div className="rounded-lg border border-white/20 bg-white/10 p-5 text-sm text-white/90">
          Don&apos;t see your exact neighborhood listed? We serve residential homes throughout Lee
          &amp; Collier Counties — call <strong className="text-white">{contact.phoneDisplay}</strong> to
          confirm dispatch.
        </div>
      )}

      {/* Selected Area Confirmation Banner */}
      <AnimatePresence mode="wait">
      {selected && (
        <motion.div
          key={selected.name}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: DURATION.base, ease: EASE }}
          className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/30 bg-[#0C1115]/90 p-5 text-white shadow-xl sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#61CE70]" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-white">
                Yes — Bray Electric serves {selected.name} ({selected.county})
              </p>
              <p className="mt-0.5 text-xs text-white/80">
                Same-week residential scheduling available from our Estero base · Permits pulled
                and filed by Bray Electric.
              </p>
            </div>
          </div>
          <Link
            href={`/contact?type=residential&city=${encodeURIComponent(selected.name)}`}
            onClick={() =>
              trackEvent("cta_click", {
                label: "Book Service in Area",
                community: selected.name,
                placement: "residential_area_finder",
              })
            }
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md bg-[#E86439] px-5 btn-label text-white transition-colors hover:bg-[#D94F1F]"
          >
            <span>Book in {selected.name}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
