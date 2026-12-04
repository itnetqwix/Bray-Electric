import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  HardHat,
  MapPin,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { COMMERCIAL_DATA, type CommercialService } from "@/data/commercial";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TrackedLink } from "@/components/ui/TrackedLink";

export const metadata: Metadata = {
  title: COMMERCIAL_DATA.seo.title,
  description: COMMERCIAL_DATA.seo.description,
  alternates: {
    canonical: "/commercial-electrician-florida-bray-electric-llc",
  },
};

const ICON_MAP: Record<CommercialService["iconName"], typeof Building2> = {
  building: Building2,
  utensils: UtensilsCrossed,
  "hard-hat": HardHat,
  gauge: Gauge,
  zap: Zap,
  clipboard: ClipboardCheck,
};

export default function CommercialPage() {
  return (
    <>
      {/* COMMERCIAL HERO */}
      <PageHero
        breadcrumb="Commercial"
        tone="green"
        eyebrow={COMMERCIAL_DATA.hero.eyebrow}
        title={COMMERCIAL_DATA.hero.heading}
        description={COMMERCIAL_DATA.hero.description}
        image={COMMERCIAL_DATA.hero.image}
        imageClassName="object-cover object-right opacity-35"
        badges={COMMERCIAL_DATA.hero.gcReadinessBadges}
        primary={{
          label: "Request Commercial Quote",
          href: "/contact?type=commercial#estimate",
          eventLabel: "Contact Us for a Commercial Quote",
          placement: "commercial_hero",
        }}
      />

      {/* 6 COMMERCIAL CAPABILITIES GRID */}
      <section className="bg-white section">
        <div className="container-site">
          <SectionHeading
            eyebrow="Commercial Scopes"
            heading="Built for General Contractors, Developers & Property Managers"
            description="No excuses. No missed inspections. No budget surprises. Explore our statewide commercial electrical capabilities."
            align="center"
            tone="green"
          />

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {COMMERCIAL_DATA.services.map((service) => {
              const Icon = ICON_MAP[service.iconName];
              return (
                <Reveal key={service.id}>
                  <article
                    id={service.id}
                    className="flex scroll-mt-28 flex-col justify-between rounded-2xl border border-[#E2E4E6] bg-[#FDFDFD] p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#E86439]/60 hover:shadow-md"
                  >
                    <div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3EE] text-[#E86439]">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h2 className="h-card mt-5 text-[#231F20]">
                        {service.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#333333]">
                        {service.description}
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-[#E2E4E6] pt-4">
                        {service.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs font-semibold text-[#231F20]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#196C2B]"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-2">
                      <TrackedLink
                        href={`/contact?type=commercial&service=${service.slug}`}
                        eventName="service_interest"
                        eventProps={{
                          projectType: "commercial",
                          serviceId: service.slug,
                          serviceLabel: service.shortTitle,
                          placement: "commercial_service_card",
                        }}
                        className="inline-flex items-center gap-1.5 btn-label text-[#E86439] transition-colors hover:text-[#196C2B]"
                      >
                        <span>Bid {service.shortTitle}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </TrackedLink>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* STATEWIDE COMMERCIAL SERVICE AREA */}
      <section className="bray-green-facets section text-white">
        <div className="container-site">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeading
                eyebrow={COMMERCIAL_DATA.statewideCoverage.eyebrow}
                heading={COMMERCIAL_DATA.statewideCoverage.heading}
                description="Licensed statewide across Florida with Estero headquarters and established commercial crews mobilized for single-site and multi-site rollouts."
                tone="white"
              />
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <TrackedLink
                  href={COMMERCIAL_DATA.statewideCoverage.ctaHref}
                  eventName="cta_click"
                  eventProps={{
                    label: COMMERCIAL_DATA.statewideCoverage.ctaLabel,
                    placement: "commercial_statewide_cta",
                  }}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white bg-[#E86439] px-7 btn-label text-white shadow-lg transition-colors hover:bg-[#D94F1F]"
                >
                  <span>{COMMERCIAL_DATA.statewideCoverage.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TrackedLink>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {COMMERCIAL_DATA.statewideCoverage.tiers.map((tier) => (
                <div
                  key={tier.label}
                  className="rounded-2xl border border-white/20 bg-[#0C1115]/45 p-6 backdrop-blur-sm"
                >
                  <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#61CE70]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tier.label}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tier.markets.map((market) => (
                      <span
                        key={market}
                        className="rounded-md bg-white/15 px-2.5 py-1 text-xs font-bold text-white"
                      >
                        {market}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-white/80">
                    {tier.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        heading="Bidding or planning a commercial project?"
        description="Send us your scope. We respond the same business day, and a certificate of insurance is available before mobilization."
        cta={{
          label: "Request Commercial Quote",
          href: "/contact?type=commercial#estimate",
        }}
        placement="commercial_bottom_cta"
      />
    </>
  );
}
