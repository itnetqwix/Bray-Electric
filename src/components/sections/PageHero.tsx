import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Phone, ShieldCheck } from "lucide-react";
import { getSiteContact } from "@/lib/site-config";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { Parallax } from "@/components/motion/Parallax";
import { HeroItem, HeroStagger } from "@/components/motion/HeroStagger";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  image: { src: string; alt: string };
  imageClassName?: string;
  tone?: "orange" | "green";
  badges?: ReadonlyArray<string>;
  breadcrumb: string;
  primary: { label: string; href: string; eventLabel: string; placement: string };
}

/** Shared inner-page hero: same height, breadcrumb, eyebrow, headline, CTA pair and intro motion. */
export async function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageClassName = "object-cover opacity-35",
  tone = "orange",
  badges,
  breadcrumb,
  primary,
}: PageHeroProps) {
  const contact = await getSiteContact();
  const chip =
    tone === "green"
      ? "border-[#61CE70]/50 bg-[#196C2B]/40"
      : "border-[#E86439]/60 bg-[#E86439]/20";

  return (
    <section className="relative overflow-hidden bg-[#0C1115] text-white">
      <Parallax className="absolute inset-x-0 -bottom-10 -top-10" offset={24}>
        <Image src={image.src} alt={image.alt} fill priority sizes="100vw" className={imageClassName} />
      </Parallax>
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0C1115]/95 via-[#0C1115]/82 to-[#0C1115]/50"
        aria-hidden="true"
      />

      <div className="container-site relative z-10 py-12 sm:py-16 lg:py-24">
        <HeroStagger className="max-w-3xl space-y-5">
          <HeroItem>
            <nav aria-label="Breadcrumb" className="text-xs font-semibold text-white/70">
              <ol className="flex items-center gap-1.5">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <li aria-current="page" className="text-white">
                  {breadcrumb}
                </li>
              </ol>
            </nav>
          </HeroItem>

          <HeroItem>
            <div
              className={`eyebrow inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-white ${chip}`}
            >
              <ShieldCheck className="h-4 w-4 text-[#61CE70]" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
          </HeroItem>

          <HeroItem>
            <h1 className="h-page text-white">{title}</h1>
          </HeroItem>

          <HeroItem>
            <p className="lead text-white/90">{description}</p>
          </HeroItem>

          {badges && badges.length > 0 && (
            <HeroItem>
              <ul className="flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <li
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#61CE70]" aria-hidden="true" />
                    {badge}
                  </li>
                ))}
              </ul>
            </HeroItem>
          )}

          <HeroItem>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
              <TrackedLink
                href={primary.href}
                eventName="cta_click"
                eventProps={{ label: primary.eventLabel, placement: primary.placement }}
                className="btn-label inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-[#E86439] px-7 text-white shadow-lg transition-colors hover:bg-[#D94F1F]"
              >
                <span>{primary.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
              <TrackedLink
                href={contact.phoneHref}
                eventName="phone_call_click"
                eventProps={{ placement: primary.placement }}
                className="btn-label inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border-2 border-white/80 px-6 text-white transition-colors hover:bg-white hover:text-[#231F20]"
              >
                <Phone className="h-4 w-4 text-[#F26430]" aria-hidden="true" />
                <span>Call {contact.phoneDisplay}</span>
              </TrackedLink>
            </div>
          </HeroItem>
        </HeroStagger>
      </div>
    </section>
  );
}
