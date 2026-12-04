import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  CheckCircle2,
  Fan,
  Home as HomeIcon,
  LayoutGrid,
  type LucideIcon,
  Phone,
  ShieldCheck,
  Users,
  Zap,
  CloudLightning,
  Plug,
} from "lucide-react";
import { HOME_DATA } from "@/data/home";
import { HOME_FAQS, HOME_SERVICES, HOW_IT_WORKS, type ServiceIconKey } from "@/data/home-extras";
import { getSiteContact } from "@/lib/site-config";
import { CtaBand } from "@/components/sections/CtaBand";
import { QuickEstimate } from "@/components/sections/QuickEstimate";
import { ServiceAreaFinder } from "@/components/sections/ServiceAreaFinder";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { DrawLine } from "@/components/motion/DrawLine";
import { CountUp } from "@/components/motion/CountUp";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { Parallax } from "@/components/motion/Parallax";
import { HeroItem, HeroSide, HeroStagger } from "@/components/motion/HeroStagger";
import { RESIDENTIAL_DATA } from "@/data/residential";
import { SITE_CONFIG } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TrackedLink } from "@/components/ui/TrackedLink";

export const metadata: Metadata = {
  title: { absolute: HOME_DATA.seo.title },
  description: HOME_DATA.seo.description,
  alternates: { canonical: "/" },
};

const SERVICE_ICONS: Record<ServiceIconKey, LucideIcon> = {
  panel: LayoutGrid,
  generator: BatteryCharging,
  ev: Plug,
  surge: CloudLightning,
  lighting: Fan,
  service: Zap,
  commercial: Building2,
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default async function HomePage() {
  const contact = await getSiteContact();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      {/* HERO: Architectural lighting photo + signature Bray angular orange band */}
      <section className="relative overflow-hidden bg-[#0C1115]">
        <div className="relative">
          <Parallax className="absolute inset-x-0 -bottom-10 -top-10" offset={28}>
            <Image
              src={HOME_DATA.hero.heroImage.src}
              alt={HOME_DATA.hero.heroImage.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-50"
            />
          </Parallax>
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0C1115]/95 via-[#0C1115]/80 to-[#0C1115]/45"
            aria-hidden="true"
          />

          <div className="container-site relative z-10 grid grid-cols-1 items-center gap-10 pb-14 pt-10 lg:grid-cols-12 lg:gap-12 lg:pb-20 lg:pt-16">
            <HeroStagger className="space-y-6 lg:col-span-7">
              <HeroItem><div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E86439]/60 bg-[#E86439]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4 text-[#61CE70]" aria-hidden="true" />
                <span>{SITE_CONFIG.licenseDisplay} · Lee &amp; Collier Counties</span>
              </div></HeroItem>

              <HeroItem><h1 className="h-display text-white">
                {HOME_DATA.hero.headline}
              </h1></HeroItem>

              <HeroItem><p className="lead max-w-xl text-white/90">
                Family-run, licensed electricians in Estero, Florida. A real person answers the
                phone, we show up when scheduled, and we stand behind every job.
              </p></HeroItem>

              <HeroItem><ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-white/95">
                {["Free estimates", "Same-week scheduling", "Permitted & insured"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#61CE70]" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul></HeroItem>

              <HeroItem><div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <TrackedLink
                  href={contact.phoneHref}
                  eventName="phone_call_click"
                  eventProps={{ placement: "home_hero" }}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border-2 border-white/80 bg-white/10 px-6 btn-label text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-[#231F20]"
                >
                  <Phone className="h-4 w-4 text-[#F26430]" aria-hidden="true" />
                  <span>Call {contact.phoneDisplay}</span>
                </TrackedLink>
                <TrackedLink
                  href={HOME_DATA.hero.secondaryCta.href}
                  eventName="cta_click"
                  eventProps={{ label: HOME_DATA.hero.secondaryCta.label, placement: "home_hero" }}
                  className="inline-flex min-h-[44px] items-center justify-center px-3 text-xs font-bold uppercase tracking-wider text-white/85 underline-offset-4 hover:text-white hover:underline"
                >
                  {HOME_DATA.hero.secondaryCta.label}
                </TrackedLink>
              </div></HeroItem>
            </HeroStagger>

            <HeroSide className="lg:col-span-5">
              <QuickEstimate />
            </HeroSide>
          </div>
        </div>

        {/* Signature Bray Electric Orange Trust Strip */}
        <div className="bray-orange-facets relative border-t border-white/15 text-white">
          <div className="container-site grid grid-cols-2 gap-4 py-6 lg:grid-cols-4 lg:gap-8">
            {HOME_DATA.hero.trustHighlights.map((item) => (
              <div
                key={item.label}
                className="border-l-2 border-white/40 pl-3.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                  {item.label}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-white sm:text-base">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="bg-white section">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              eyebrow="What we do"
              heading="Electrical services, done right"
              description="Pick a service to start an estimate. Each one is handled by a licensed Bray Electric electrician."
              align="center"
              tone="green"
            />
          </Reveal>

          <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_SERVICES.map((svc) => {
              const Icon = SERVICE_ICONS[svc.icon];
              const isCommercial = svc.type === "commercial";
              return (
                <StaggerItem as="li" key={svc.id} className="h-full">
                  <div
                    className={`group flex h-full flex-col rounded-2xl border p-6 shadow-[0_8px_24px_rgba(12,17,21,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(12,17,21,0.12)] ${
                      isCommercial
                        ? "border-[#196C2B]/25 bg-[#ECF6EE]"
                        : "border-[#E2E4E6] bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${
                        isCommercial ? "bg-[#196C2B] text-white" : "bg-[#FFF3EE] text-[#E86439]"
                      }`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-extrabold text-[#231F20]">{svc.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#333333]">{svc.blurb}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <TrackedLink
                        href={`/contact?type=${svc.type}&service=${svc.id}#estimate`}
                        eventName="service_interest"
                        eventProps={{
                          projectType: svc.type,
                          serviceId: svc.id,
                          serviceLabel: svc.title,
                          placement: "home_services_grid",
                        }}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-extrabold ${
                          isCommercial
                            ? "text-[#196C2B] hover:text-[#12501F]"
                            : "text-[#E86439] hover:text-[#D94F1F]"
                        }`}
                      >
                        Get an estimate
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </TrackedLink>
                      <TrackedLink
                        href={svc.detailHref}
                        eventName="nav_click"
                        eventProps={{ destination: svc.detailHref, placement: "home_services_grid" }}
                        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#5C6268] underline-offset-4 hover:text-[#231F20] hover:underline"
                      >
                        Details
                      </TrackedLink>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#0C1115] section-tight text-white">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              heading="From first call to finished job"
              align="center"
              tone="white"
            />
          </Reveal>
          <Stagger as="ol" gap={0.12} className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => (
              <StaggerItem as="li" key={item.step}>
                <div className="flex items-center gap-4">
                  <span className="font-display-brand flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E86439] text-lg text-white shadow-[0_0_0_6px_rgba(232,100,57,0.18)]">
                    {item.step}
                  </span>
                  {idx < HOW_IT_WORKS.length - 1 && (
                    <DrawLine
                      delay={0.3 + idx * 0.25}
                      className="hidden h-px flex-1 bg-gradient-to-r from-[#E86439]/70 to-white/10 lg:block"
                    />
                  )}
                </div>
                <h3 className="mt-5 text-base font-extrabold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{item.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <TrackedLink
              href="/contact#estimate"
              eventName="cta_click"
              eventProps={{ label: "Start my estimate", placement: "home_how_it_works" }}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-[#E86439] px-7 btn-label text-white transition-colors hover:bg-[#D94F1F]"
            >
              Start my estimate
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TrackedLink>
            <span className="text-sm text-white/70">{contact.hours.replace(/^Hours:\s*/i, "")}</span>
          </Reveal>
        </div>
      </section>

      {/* WHY SOUTHWEST FLORIDA CHOOSES BRAY ELECTRIC */}
      <section className="bg-[#E9E9E9] section">
        <div className="container-site">
          <SectionHeading
            eyebrow={HOME_DATA.whyChoose.eyebrow}
            heading={HOME_DATA.whyChoose.heading}
            align="center"
            tone="green"
          />

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {HOME_DATA.whyChoose.pillars.map((pillar, idx) => (
              <article
                key={pillar.id}
                className="group overflow-hidden rounded-2xl border border-[#D8DCDF] bg-white shadow-[0_12px_32px_rgba(12,17,21,0.06)] transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0C1115]">
                  <Image
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#0C1115]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    {idx === 0 ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#61CE70]" aria-hidden="true" />
                    ) : (
                      <Users className="h-3.5 w-3.5 text-[#E86439]" aria-hidden="true" />
                    )}
                    <span>{pillar.badge}</span>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="h-card text-[#E86439]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#333333]">
                    {pillar.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* NO SHORTCUTS BLOCK */}
          <div className="mt-14 overflow-hidden rounded-2xl border border-[#D8DCDF] bg-white p-7 shadow-sm sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-7">
                <SectionHeading
                  eyebrow={HOME_DATA.noShortcuts.eyebrow}
                  heading={HOME_DATA.noShortcuts.heading}
                  tone="green"
                />
                {HOME_DATA.noShortcuts.paragraphs.map((p) => (
                  <p key={p.slice(0, 28)} className="text-base leading-relaxed text-[#333333]">
                    {p}
                  </p>
                ))}
              </div>

              <div className="rounded-xl border border-[#196C2B]/20 bg-[#ECF6EE] p-6 lg:col-span-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#196C2B]">
                  The Bray Electric Standard
                </p>
                <ul className="mt-4 space-y-3.5">
                  {HOME_DATA.noShortcuts.standards.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm font-semibold text-[#231F20]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#196C2B]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 border-t border-[#196C2B]/15 pt-5">
                  <TrackedLink
                    href="/about"
                    eventName="cta_click"
                    eventProps={{ label: "Meet Our Estero Team", placement: "no_shortcuts_card" }}
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-[#E86439] hover:text-[#D94F1F]"
                  >
                    <span>Meet Our Estero Team</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TrackedLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESIDENTIAL SHOWCASE */}
      <section className="bg-[#FDFDFD] section">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <SectionHeading
              eyebrow={HOME_DATA.residentialShowcase.eyebrow}
              heading={HOME_DATA.residentialShowcase.heading}
              description={HOME_DATA.residentialShowcase.description}
              tone="green"
            />

            <div className="flex flex-wrap gap-2">
              {HOME_DATA.residentialShowcase.quickTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E6] bg-[#F7F7F7] px-3.5 py-1.5 text-xs font-bold text-[#231F20]"
                >
                  <HomeIcon className="h-3.5 w-3.5 text-[#E86439]" aria-hidden="true" />
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <TrackedLink
                href={HOME_DATA.residentialShowcase.cta.href}
                eventName="service_interest"
                eventProps={{
                  projectType: "residential",
                  serviceId: "residential_overview",
                  serviceLabel: "Residential Services Overview",
                  placement: "home_residential_section",
                }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#E86439] px-7 btn-label text-white shadow-[0_8px_20px_rgba(232,100,57,0.28)] transition-colors hover:bg-[#D94F1F]"
              >
                <span>{HOME_DATA.residentialShowcase.cta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E4E6] shadow-[0_18px_40px_rgba(12,17,21,0.12)]">
              <Image
                src={HOME_DATA.residentialShowcase.image.src}
                alt={HOME_DATA.residentialShowcase.image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E2E4E6] bg-white px-5 py-3.5 shadow-sm sm:absolute sm:-bottom-5 sm:left-6 sm:right-6 sm:mt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[#196C2B]">
                Lee &amp; Collier Counties
              </span>
              <span className="text-xs font-semibold text-[#333333]">
                Same-Week Residential Dispatch
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* COMMERCIAL SHOWCASE */}
      <section className="border-t border-[#E2E4E6] bg-[#F7F7F7] section">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="relative order-2 lg:order-1 lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E4E6] shadow-[0_18px_40px_rgba(12,17,21,0.12)]">
              <Image
                src={HOME_DATA.commercialShowcase.image.src}
                alt={HOME_DATA.commercialShowcase.image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#196C2B] px-5 py-3.5 text-white shadow-md sm:absolute sm:-bottom-5 sm:left-6 sm:right-6 sm:mt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[#61CE70]">
                {SITE_CONFIG.licenseDisplay}
              </span>
              <span className="text-xs font-semibold text-white">
                Florida Statewide Commercial
              </span>
            </div>
          </div>

          <div className="order-1 space-y-6 lg:order-2 lg:col-span-6">
            <SectionHeading
              eyebrow={HOME_DATA.commercialShowcase.eyebrow}
              heading={HOME_DATA.commercialShowcase.heading}
              description={HOME_DATA.commercialShowcase.description}
              tone="green"
            />

            <div className="flex flex-wrap gap-2">
              {HOME_DATA.commercialShowcase.quickTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#196C2B]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#231F20]"
                >
                  <Building2 className="h-3.5 w-3.5 text-[#196C2B]" aria-hidden="true" />
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <TrackedLink
                href={HOME_DATA.commercialShowcase.cta.href}
                eventName="service_interest"
                eventProps={{
                  projectType: "commercial",
                  serviceId: "commercial_overview",
                  serviceLabel: "Commercial Services Overview",
                  placement: "home_commercial_section",
                }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#196C2B] px-7 btn-label text-white shadow-[0_8px_20px_rgba(25,108,43,0.28)] transition-colors hover:bg-[#12501F]"
              >
                <span>{HOME_DATA.commercialShowcase.cta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE AREA */}
      <section className="bray-green-facets section text-white">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              eyebrow={RESIDENTIAL_DATA.serviceArea.eyebrow}
              heading="Do we serve your neighborhood?"
              description="Search your city or ZIP to check coverage. Commercial projects are taken statewide."
              tone="white"
            />
          </Reveal>
          <Reveal className="mt-8 grid max-w-2xl grid-cols-3 gap-4 border-y border-white/20 py-5">
            <div>
              <p className="h-section text-white">
                <CountUp to={new Set(RESIDENTIAL_DATA.serviceArea.communities.map((c) => c.county)).size} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/80">Counties served</p>
            </div>
            <div>
              <p className="h-section text-white">
                <CountUp to={RESIDENTIAL_DATA.serviceArea.communities.length} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/80">Communities</p>
            </div>
            <div>
              <p className="h-section text-white">FL</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/80">Commercial statewide</p>
            </div>
          </Reveal>
          <div className="mt-10">
            <ServiceAreaFinder />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F7F7F7] section">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Good to know"
              heading="Frequently asked questions"
              align="center"
              tone="green"
            />
          </Reveal>
          <Reveal className="mt-10">
            <FaqAccordion items={HOME_FAQS} />
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <CtaBand
        heading={HOME_DATA.finalCta.heading}
        description={HOME_DATA.finalCta.subcopy}
        cta={{ label: HOME_DATA.finalCta.ctaLabel, href: "/contact#estimate" }}
        placement="home_bottom_cta"
      />
    </>
  );
}
