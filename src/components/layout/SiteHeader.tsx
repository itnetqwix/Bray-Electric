"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Clock, Menu, Phone, X } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/analytics/tracker";
import { DURATION, EASE } from "@/lib/motion";
import { useSiteContact } from "@/components/layout/SiteContactProvider";

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const contact = useSiteContact();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  // Hide on scroll down, reveal on scroll up; always visible near the top.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 8);
    if (mobileOpen || latest <= 160) setHidden(false);
    else if (latest > prev + 2) setHidden(true);
    else if (latest < prev - 2) setHidden(false);
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const onEstimatePage = pathname === "/contact";

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: DURATION.base, ease: EASE }}
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur-md transition-shadow duration-200",
        scrolled
          ? "border-[#E2E4E6] shadow-[0_6px_24px_rgba(12,17,21,0.08)]"
          : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          href="/"
          onClick={() => trackEvent("nav_click", { destination: "/", placement: "logo" })}
          className="flex shrink-0 items-center focus-visible:rounded-md"
          aria-label="Bray Electric LLC Home"
        >
          <Image
            src={SITE_CONFIG.logo.primary}
            alt={SITE_CONFIG.logo.alt}
            width={220}
            height={77}
            priority
            className="h-10 w-auto object-contain sm:h-12"
          />
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {SITE_CONFIG.navigation.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() =>
                  trackEvent("nav_click", {
                    destination: item.href,
                    label: item.label,
                    placement: "desktop_header",
                  })
                }
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-3.5 py-2 text-[15px] font-bold tracking-tight transition-colors",
                  active ? "text-[#E86439]" : "text-[#231F20] hover:text-[#E86439]"
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    className="absolute inset-x-3.5 bottom-0.5 h-[2px] rounded-full bg-[#E86439]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={contact.phoneHref}
            onClick={() => trackEvent("phone_call_click", { placement: "desktop_header" })}
            className="group flex flex-col items-end leading-tight"
            aria-label={`Call Bray Electric at ${contact.phoneDisplay}`}
          >
            <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-[#231F20] transition-colors group-hover:text-[#E86439]">
              <Phone className="h-4 w-4 text-[#E86439]" aria-hidden="true" />
              {contact.phoneDisplay}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C6268]">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {contact.hoursShort}
            </span>
          </a>
          {!onEstimatePage && (
            <Link
              href="/contact"
              onClick={() =>
                trackEvent("cta_click", { label: "Free Estimate", placement: "desktop_header" })
              }
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#E86439] px-5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_6px_18px_rgba(232,100,57,0.28)] transition-all hover:bg-[#D94F1F] hover:shadow-[0_8px_22px_rgba(232,100,57,0.38)]"
            >
              Free Estimate
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E2E4E6] text-[#231F20] transition-colors hover:border-[#E86439] hover:text-[#E86439]"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          id="mobile-nav-drawer"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: DURATION.base, ease: EASE }}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#E2E4E6] bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {SITE_CONFIG.navigation.map((item, i) => {
              const active = isActivePath(pathname, item.href);
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: DURATION.base, ease: EASE, delay: 0.04 * i + 0.05 }}
                >
                <Link
                  href={item.href}
                  onClick={() => {
                    trackEvent("nav_click", {
                      destination: item.href,
                      label: item.label,
                      placement: "mobile_drawer",
                    });
                    setMobileOpen(false);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[48px] items-center justify-between rounded-md px-4 text-base font-bold transition-colors",
                    active ? "bg-[#FFF3EE] text-[#E86439]" : "text-[#231F20] hover:bg-[#F7F7F7]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-[#E86439]" aria-hidden="true" />
                  )}
                </Link>
                </motion.div>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#E2E4E6] pt-4 sm:grid-cols-2">
            <a
              href={contact.phoneHref}
              onClick={() => trackEvent("phone_call_click", { placement: "mobile_drawer_cta" })}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#196C2B] px-4 text-sm font-extrabold uppercase tracking-wider text-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {contact.phoneDisplay}
            </a>
            <Link
              href="/contact"
              onClick={() => {
                trackEvent("cta_click", {
                  label: "Request Free Estimate",
                  placement: "mobile_drawer_cta",
                });
                setMobileOpen(false);
              }}
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#E86439] px-4 text-sm font-extrabold uppercase tracking-wider text-white"
            >
              Free Estimate
            </Link>
          </div>
          <p className="mt-3 text-center text-xs font-medium text-[#5C6268]">{contact.hours}</p>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.header>
  );
}
