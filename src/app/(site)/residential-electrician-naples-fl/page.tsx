import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { RESIDENTIAL_DATA } from "@/data/residential";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { ServiceAreaFinder } from "@/components/sections/ServiceAreaFinder";

export const metadata: Metadata = {
  title: RESIDENTIAL_DATA.seo.title,
  description: RESIDENTIAL_DATA.seo.description,
  alternates: { canonical: "/residential-electrician-naples-fl" },
};

export default function ResidentialPage() {
  return (
    <>
      {/* HERO */}
      <PageHero
        breadcrumb="Residential"
        eyebrow={RESIDENTIAL_DATA.hero.eyebrow}
        title={RESIDENTIAL_DATA.hero.heading}
        description={RESIDENTIAL_DATA.hero.description}
        image={RESIDENTIAL_DATA.hero.image}
        primary={{
          label: "Schedule Residential Service",
          href: "/contact?type=residential#estimate",
          eventLabel: "Schedule Residential Service",
          placement: "residential_hero",
        }}
      />

      {/* 5 RESIDENTIAL SERVICE PILLARS */}
      <section className="bg-[#FDFDFD] section">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Licensed Residential Scope"
            heading="Complete Home Electrical Services — Done By the Book"
            description="Every job is permitted where required in Lee and Collier Counties, priced transparently upfront, and completed cleanly by licensed electricians."
            align="center"
            tone="green"
          />

          <div className="space-y-12">
            {RESIDENTIAL_DATA.services.map((service, index) => {
              const reversed = index % 2 === 1;
              return (
                <Reveal key={service.id}>
                  <article
                    id={service.id}
                    className="grid scroll-mt-28 grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-[#E2E4E6] bg-white p-6 shadow-[0_10px_28px_rgba(12,17,21,0.05)] sm:p-8 lg:grid-cols-12 lg:gap-10"
                  >
                    <div
                      className={
                        reversed
                          ? "relative aspect-[4/3] overflow-hidden rounded-xl lg:order-2 lg:col-span-5"
                          : "relative aspect-[4/3] overflow-hidden rounded-xl lg:col-span-5"
                      }
                    >
                      <Image
                        src={service.image}
                        alt={service.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                      {service.highlight && (
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#E86439] px-3.5 py-1 text-xs font-extrabold text-white shadow-md">
                          {service.highlight}
                        </span>
                      )}
                    </div>

                    <div
                      className={
                        reversed
                          ? "space-y-4 lg:order-1 lg:col-span-7"
                          : "space-y-4 lg:col-span-7"
                      }
                    >
                      <h2 className="h-card text-[#196C2B]">{service.title}</h2>
                      <p className="text-base leading-relaxed text-[#333333]">
                        {service.description}
                      </p>
                      <ul className="space-y-2 pt-1">
                        {service.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-2.5 text-sm font-semibold text-[#231F20]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#E86439]"
                              aria-hidden="true"
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-2">
                        <TrackedLink
                          href={`/contact?type=residential&service=${service.slug}`}
                          eventName="service_interest"
                          eventProps={{
                            projectType: "residential",
                            serviceId: service.slug,
                            serviceLabel: service.shortTitle,
                            placement: "residential_service_card",
                          }}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#196C2B] px-6 btn-label text-white transition-colors hover:bg-[#E86439]"
                        >
                          <span>Request Quote for {service.shortTitle}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </TrackedLink>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE 16-COMMUNITY SERVICE AREA FINDER */}
      <section className="bray-green-facets section text-white">
        <div className="container-site">
          <SectionHeading
            eyebrow={RESIDENTIAL_DATA.serviceArea.eyebrow}
            heading={RESIDENTIAL_DATA.serviceArea.heading}
            description={RESIDENTIAL_DATA.serviceArea.subtitle}
            tone="white"
          />

          <div className="mt-10">
            <ServiceAreaFinder />
          </div>
        </div>
      </section>

      {/* SCHEDULE RESIDENTIAL SERVICE CALL CTA */}
      <CtaBand
        heading={RESIDENTIAL_DATA.cta.heading}
        description={RESIDENTIAL_DATA.cta.description}
        cta={{
          label: RESIDENTIAL_DATA.cta.ctaLabel,
          href: RESIDENTIAL_DATA.cta.ctaHref,
        }}
        placement="residential_bottom_cta"
      />
    </>
  );
}
