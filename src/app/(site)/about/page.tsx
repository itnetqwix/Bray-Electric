import Image from "next/image";
import type { Metadata } from "next";
import {
  Award,
  CheckCircle2,
  Flag,
  Hammer,
  Handshake,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { ABOUT_DATA } from "@/data/about";
import { SITE_CONFIG } from "@/data/site";
import { CtaBand } from "@/components/sections/CtaBand";
import {
  HeroItem,
  HeroSide,
  HeroStagger,
} from "@/components/motion/HeroStagger";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: ABOUT_DATA.seo.title,
  description: ABOUT_DATA.seo.description,
  alternates: { canonical: "/about" },
};

const VALUE_ICONS = {
  integrity: ShieldCheck,
  craftsmanship: Hammer,
  accountability: CheckCircle2,
  service: HeartHandshake,
  patriotism: Flag,
  dependability: Award,
} as const;

export default function AboutPage() {
  return (
    <>
      {/* ABOUT HERO */}
      <section className="bg-[#F7F7F7] section-tight">
        <div className="container-site grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <HeroStagger className="space-y-5 lg:col-span-7">
            <HeroItem>
              <SectionHeading
                as="h1"
                eyebrow={ABOUT_DATA.hero.eyebrow}
                heading={ABOUT_DATA.hero.heading}
                tone="green"
              />
            </HeroItem>
            <HeroItem>
              <p className="text-lg font-bold text-[#E86439] sm:text-xl">
                {ABOUT_DATA.hero.subtitle}
              </p>
            </HeroItem>
            <HeroItem className="space-y-4 text-base leading-relaxed text-[#333333]">
              {ABOUT_DATA.hero.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="prose-width">
                  {p}
                </p>
              ))}
            </HeroItem>
          </HeroStagger>

          <HeroSide className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E4E6] shadow-[0_18px_40px_rgba(12,17,21,0.12)]">
              <Image
                src={ABOUT_DATA.hero.image.src}
                alt={ABOUT_DATA.hero.image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#196C2B]/20 bg-white p-4 shadow-sm">
              <Handshake
                className="h-8 w-8 shrink-0 text-[#E86439]"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold leading-snug text-[#231F20]">
                &ldquo;{SITE_CONFIG.footerQuote}&rdquo;
              </p>
            </div>
          </HeroSide>
        </div>
      </section>

      {/* WHAT WE STAND FOR (6 CORE VALUES) */}
      <section className="bray-orange-facets section text-white">
        <div className="container-site">
          <SectionHeading
            eyebrow={ABOUT_DATA.valuesSection.eyebrow}
            heading={ABOUT_DATA.valuesSection.heading}
            description={ABOUT_DATA.valuesSection.intro}
            align="center"
            tone="white"
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ABOUT_DATA.valuesSection.values.map((val) => {
              const Icon =
                VALUE_ICONS[val.id as keyof typeof VALUE_ICONS] ?? ShieldCheck;
              return (
                <Reveal key={val.id} className="h-full">
                  <article className="h-full rounded-2xl border border-white/25 bg-white p-6 text-[#231F20] shadow-[0_14px_30px_rgba(12,17,21,0.16)]">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FFF3EE] text-[#E86439]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="h-card mt-4 text-[#196C2B]">{val.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#333333]">
                      {val.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* MEET OUR TEAM */}
      <section className="bg-[#E9E9E9] section">
        <div className="container-site">
          <SectionHeading
            eyebrow={ABOUT_DATA.teamSection.eyebrow}
            heading={ABOUT_DATA.teamSection.heading}
            description={ABOUT_DATA.teamSection.subtitle}
            align="center"
            tone="green"
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_DATA.teamSection.members.map((member) => (
              <Reveal key={member.id} className="h-full">
                <article className="flex h-full flex-col items-center rounded-2xl border border-[#D8DCDF] bg-white p-7 text-center shadow-sm transition-transform duration-200 hover:-translate-y-1">
                  <div
                    className={
                      member.accent === "orange"
                        ? "flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FFF3EE] bg-[#E86439] text-white shadow-md"
                        : "flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#ECF6EE] bg-[#196C2B] text-white shadow-md"
                    }
                    aria-hidden="true"
                  >
                    <span className="font-display-brand text-2xl tracking-wider">
                      {member.initials}
                    </span>
                  </div>

                  <h3 className="h-card mt-5 text-[#231F20]">{member.name}</h3>
                  <p className="mt-1 text-sm font-bold text-[#E86439]">
                    {member.role}
                  </p>
                  {member.credential && (
                    <p className="mt-3 rounded-full bg-[#F7F7F7] px-3 py-1 text-[11px] font-semibold text-[#5C6268]">
                      {member.credential}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LOCAL OWNERSHIP, LOCAL ACCOUNTABILITY */}
      <section className="bg-white section">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E4E6] shadow-lg lg:col-span-5">
            <Image
              src={ABOUT_DATA.localAccountability.image.src}
              alt={ABOUT_DATA.localAccountability.image.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>

          <div className="space-y-5 lg:col-span-7">
            <SectionHeading
              eyebrow={ABOUT_DATA.localAccountability.eyebrow}
              heading={ABOUT_DATA.localAccountability.heading}
              tone="green"
            />
            <p className="text-base leading-relaxed text-[#333333]">
              {ABOUT_DATA.localAccountability.body}
            </p>
            <ul className="space-y-2.5 pt-1">
              {ABOUT_DATA.localAccountability.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm font-bold text-[#231F20]"
                >
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#196C2B]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <CtaBand
        tone="green"
        heading={ABOUT_DATA.closingCta.heading}
        description={ABOUT_DATA.closingCta.subcopy}
        cta={{
          label: ABOUT_DATA.closingCta.ctaLabel,
          href: ABOUT_DATA.closingCta.ctaHref,
        }}
        placement="about_bottom_cta"
      />
    </>
  );
}
