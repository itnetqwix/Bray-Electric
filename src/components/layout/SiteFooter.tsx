import Image from "next/image";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { Reveal } from "@/components/motion/Reveal";
import { TrackedLink } from "@/components/ui/TrackedLink";
import type { SiteContact } from "@/lib/site-contact";

const SERVICE_QUICK_LINKS = [
  { label: "Panel Upgrades & Inspections", href: "/residential-electrician-naples-fl#panel-upgrades" },
  { label: "Storm Generator & Battery", href: "/residential-electrician-naples-fl#generator-installation" },
  { label: "Level 2 EV Chargers", href: "/residential-electrician-naples-fl#ev-charger" },
  { label: "Whole-Home Surge ($300–$600)", href: "/residential-electrician-naples-fl#surge-protection" },
  { label: "Commercial TI & Retail", href: "/commercial-electrician-florida-bray-electric-llc#tenant-improvements" },
  { label: "GC & Developer Partnerships", href: "/commercial-electrician-florida-bray-electric-llc#gc-developers" },
];

export function SiteFooter({ contact }: { contact: SiteContact }) {
  return (
    <footer className="bg-[#0C1115] pb-24 text-white md:pb-10">
      {/* Top Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#196C2B] via-[#E86439] to-[#196C2B]" />

      <div className="container-site py-14">
        <Reveal y={14} className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <TrackedLink
              href="/"
              eventName="nav_click"
              eventProps={{ placement: "footer_logo" }}
              className="inline-block"
            >
              <Image
                src={SITE_CONFIG.logo.footer}
                alt={SITE_CONFIG.logo.alt}
                width={200}
                height={95}
                className="h-14 w-auto object-contain"
              />
            </TrackedLink>

            <blockquote className="border-l-2 border-[#E86439] pl-4 text-sm leading-relaxed text-white/85">
              &ldquo;{SITE_CONFIG.footerQuote}&rdquo;
              <footer className="mt-1.5 text-xs font-bold uppercase tracking-wider text-[#F26430]">
                — {SITE_CONFIG.name}
              </footer>
            </blockquote>

            <div className="inline-flex items-center gap-2 rounded-md border border-[#196C2B] bg-[#196C2B]/20 px-3 py-1.5 text-xs font-bold tracking-wide text-white">
              <ShieldCheck className="h-4 w-4 text-[#61CE70]" aria-hidden="true" />
              <span>{SITE_CONFIG.licenseDisplay} · Insured &amp; Bonded</span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              {SITE_CONFIG.socials.map((social) => (
                <TrackedLink
                  key={social.name}
                  href={social.href}
                  external
                  eventName="social_click"
                  eventProps={{ network: social.name, placement: "footer" }}
                  aria-label={`Bray Electric on ${social.name}`}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#E86439] px-4 text-xs font-bold text-white transition-colors hover:bg-[#E86439]"
                >
                  {social.name}
                </TrackedLink>
              ))}
            </div>
          </div>

          {/* Menu Column */}
          <div className="lg:col-span-2">
            <h2 className="font-display-brand text-base uppercase tracking-wider text-white">
              Menu
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/80">
              {SITE_CONFIG.navigation.map((item) => (
                <li key={item.href}>
                  <TrackedLink
                    href={item.href}
                    eventName="nav_click"
                    eventProps={{ destination: item.href, placement: "footer_menu" }}
                    className="transition-colors hover:text-[#E86439]"
                  >
                    {item.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Services Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display-brand text-base uppercase tracking-wider text-white">
              Core Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {SERVICE_QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <TrackedLink
                    href={item.href}
                    eventName="nav_click"
                    eventProps={{
                      destination: item.href,
                      label: item.label,
                      placement: "footer_services",
                    }}
                    className="transition-colors hover:text-[#E86439]"
                  >
                    {item.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display-brand text-base uppercase tracking-wider text-white">
              Contacts
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm text-white/85">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E86439]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">{SITE_CONFIG.address.short}</p>
                  <p className="text-xs text-white/65">
                    {SITE_CONFIG.address.street} · Lee &amp; Collier Counties
                  </p>
                </div>
              </li>
              <li>
                <TrackedLink
                  href={contact.phoneHref}
                  eventName="phone_call_click"
                  eventProps={{ placement: "footer_contact" }}
                  className="flex items-center gap-3 font-bold text-white transition-colors hover:text-[#E86439]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#E86439]" aria-hidden="true" />
                  <span>{contact.phoneDisplay}</span>
                </TrackedLink>
              </li>
              <li>
                <TrackedLink
                  href={contact.emailHref}
                  eventName="email_click"
                  eventProps={{ placement: "footer_contact" }}
                  className="flex items-center gap-3 text-white/85 transition-colors hover:text-[#E86439]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#E86439]" aria-hidden="true" />
                  <span>{contact.email}</span>
                </TrackedLink>
              </li>
              <li className="flex items-center gap-3 text-white/75">
                <Clock className="h-4 w-4 shrink-0 text-[#E86439]" aria-hidden="true" />
                <span>{contact.hours}</span>
              </li>
            </ul>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>{SITE_CONFIG.copyright}</p>
          <p>
            Licensed Electrical Contractor · {SITE_CONFIG.licenseDisplay} · Estero, Florida
          </p>
        </div>
      </div>
    </footer>
  );
}
