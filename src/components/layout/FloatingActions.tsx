"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { FileText, Phone } from "lucide-react";
import { useSiteContact } from "@/components/layout/SiteContactProvider";
import { trackEvent } from "@/lib/analytics/tracker";
import { SPRING_SOFT } from "@/lib/motion";

/** Appears once the visitor has scrolled past the hero's own call-to-action. */
const SHOW_AFTER_PX = 280;

export function FloatingActions() {
  const pathname = usePathname();
  const contact = useSiteContact();
  const onContact = pathname === "/contact";
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > SHOW_AFTER_PX));

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Desktop floating call pill */}
          <motion.a
            key="pill"
            href={contact.phoneHref}
            onClick={() => trackEvent("phone_call_click", { placement: "floating_call_pill" })}
            aria-label={`Call Bray Electric at ${contact.phoneDisplay}`}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.9 }}
            transition={SPRING_SOFT}
            whileHover={{ y: -2 }}
            className="bray-call-pulse fixed bottom-7 right-6 z-30 hidden items-center gap-3 rounded-full border-[3px] border-white bg-[#F26430] px-5 py-3 text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(12,17,21,0.28)] hover:bg-[#D94F1F] md:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap">Call Us · {contact.phoneDisplay}</span>
          </motion.a>

          {/* Mobile sticky action bar */}
          <motion.div
            key="bar"
            role="region"
            aria-label="Quick Contact Actions"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={SPRING_SOFT}
            className={`fixed inset-x-0 bottom-0 z-30 grid ${
              onContact ? "grid-cols-1" : "grid-cols-2"
            } gap-2 border-t border-[#E2E4E6] bg-white/95 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(12,17,21,0.12)] backdrop-blur-md md:hidden`}
          >
            <a
              href={contact.phoneHref}
              onClick={() => trackEvent("phone_call_click", { placement: "mobile_sticky_bar" })}
              className="btn-label inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#196C2B] px-3 text-white active:bg-[#12501F]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Now</span>
            </a>
            {!onContact && (
              <Link
                href="/contact#estimate"
                onClick={() =>
                  trackEvent("cta_click", { label: "Free Estimate", placement: "mobile_sticky_bar" })
                }
                className="btn-label inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#E86439] px-3 text-white active:bg-[#D94F1F]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Free Estimate</span>
              </Link>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
