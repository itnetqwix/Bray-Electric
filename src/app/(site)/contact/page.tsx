import Image from "next/image";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { CONTACT_DATA } from "@/data/contact";
import { getSiteContact } from "@/lib/site-config";
import { SITE_CONFIG } from "@/data/site";
import { EstimateForm } from "@/components/sections/EstimateForm";
import { Parallax } from "@/components/motion/Parallax";
import { HeroItem, HeroSide, HeroStagger } from "@/components/motion/HeroStagger";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TrackedLink } from "@/components/ui/TrackedLink";

export const metadata: Metadata = {
  title: CONTACT_DATA.seo.title,
  description: CONTACT_DATA.seo.description,
  alternates: { canonical: "/contact" },
};

const CARD_ICONS = {
  email: Mail,
  phone: Phone,
  location: MapPin,
  hours: Clock,
} as const;

export default async function ContactPage() {
  const contact = await getSiteContact();
  return (
    <>
      {/* HERO WITH SPLIT OFFICE DETAILS + MULTI-STEP ESTIMATE FORM */}
      <section className="relative overflow-hidden bg-[#196C2B] section-tight text-white">
        <Parallax className="absolute inset-x-0 -bottom-10 -top-10" offset={24}>
          <Image
            src={CONTACT_DATA.hero.image.src}
            alt={CONTACT_DATA.hero.image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
        </Parallax>
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#12501F]/92 via-[#196C2B]/85 to-[#0C1115]/85"
          aria-hidden="true"
        />

        <div className="container-site relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Office Details */}
          <HeroStagger className="space-y-6 lg:col-span-5 lg:pt-4">
            <HeroItem>
              <div className="eyebrow inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-white">
                <ShieldCheck className="h-4 w-4 text-[#61CE70]" aria-hidden="true" />
                <span>{CONTACT_DATA.hero.eyebrow}</span>
              </div>
            </HeroItem>

            <HeroItem>
              <h1 className="h-page text-white">{CONTACT_DATA.hero.heading}</h1>
            </HeroItem>

            <HeroItem className="space-y-4 border-t border-white/30 pt-5">
              <p className="text-xl font-extrabold text-white">
                {CONTACT_DATA.hero.mainOfficeTitle}
              </p>

              <ul className="space-y-3 text-base font-semibold text-white">
                <li>
                  <TrackedLink
                    href={contact.phoneHref}
                    eventName="phone_call_click"
                    eventProps={{ placement: "contact_hero" }}
                    className="inline-flex items-center gap-3 transition-colors hover:text-[#F26430]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E86439] text-white">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{contact.phoneDisplay}</span>
                  </TrackedLink>
                </li>

                <li>
                  <TrackedLink
                    href={contact.emailHref}
                    eventName="email_click"
                    eventProps={{ placement: "contact_hero" }}
                    className="inline-flex items-center gap-3 transition-colors hover:text-[#F26430]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E86439] text-white">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{contact.email}</span>
                  </TrackedLink>
                </li>

                <li className="flex items-center gap-3 text-white/95">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#61CE70]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{contact.hours}</span>
                </li>

                <li className="flex items-center gap-3 text-white/95">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#61CE70]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{SITE_CONFIG.address.full}</span>
                </li>
              </ul>
            </HeroItem>

            <HeroItem className="rounded-xl border border-white/20 bg-[#0C1115]/45 p-4 text-xs leading-relaxed text-white/85 backdrop-blur-sm">
              <strong className="text-white">Real People, Fast Scheduling:</strong> When you reach
              out, you connect directly with our Estero office — never an out-of-state call center.
              {` ${SITE_CONFIG.licenseDisplay}`}.
            </HeroItem>
          </HeroStagger>

          {/* Right Native Multi-Step Estimate Form */}
          <div id="estimate" className="scroll-mt-28 lg:col-span-7">
            <HeroSide>
              <Suspense
                fallback={
                  <div className="h-[520px] animate-pulse rounded-2xl bg-white/90 p-8" />
                }
              >
                <EstimateForm />
              </Suspense>
            </HeroSide>
          </div>
        </div>
      </section>

      {/* CONTACT DETAILS CARDS */}
      <section className="bg-white section">
        <div className="container-site">
          <SectionHeading
            eyebrow="Direct Line to Estero, FL"
            heading={CONTACT_DATA.intro.heading}
            description={CONTACT_DATA.intro.description}
            align="center"
            tone="green"
          />

          <Stagger className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACT_DATA.officeCards.map((card) => {
              const Icon = CARD_ICONS[card.actionType];
              const value =
                card.actionType === "phone"
                  ? contact.phoneDisplay
                  : card.actionType === "email"
                    ? contact.email
                    : card.actionType === "hours"
                      ? contact.hours
                      : card.value;
              const inner = (
                <div className="flex h-full flex-col items-center rounded-2xl border border-[#E2E4E6] bg-[#FDFDFD] p-7 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#E86439]/60">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF3EE] text-[#E86439]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#231F20]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium text-[#5C6268]">
                    {value}
                  </p>
                </div>
              );

              if (card.href && card.actionType === "phone") {
                return (
                  <StaggerItem key={card.id} className="h-full">
                    <TrackedLink
                      href={contact.phoneHref}
                      eventName="phone_call_click"
                      eventProps={{ placement: "contact_office_card" }}
                      className="block h-full"
                    >
                      {inner}
                    </TrackedLink>
                  </StaggerItem>
                );
              }
              if (card.href && card.actionType === "email") {
                return (
                  <StaggerItem key={card.id} className="h-full">
                    <TrackedLink
                      href={contact.emailHref}
                      eventName="email_click"
                      eventProps={{ placement: "contact_office_card" }}
                      className="block h-full"
                    >
                      {inner}
                    </TrackedLink>
                  </StaggerItem>
                );
              }
              return (
                <StaggerItem key={card.id} className="h-full">
                  {inner}
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>
    </>
  );
}
