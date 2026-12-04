"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { DURATION, EASE } from "@/lib/motion";
import { trackEvent } from "@/lib/analytics/tracker";

export function FaqAccordion({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {items.map((faq, i) => {
        const isOpen = open === i;
        return (
          <div
            key={faq.q}
            className={`rounded-xl border bg-white transition-shadow duration-300 ${
              isOpen ? "border-[#E86439]/40 shadow-md" : "border-[#E2E4E6]"
            }`}
          >
            <h3>
              <button
                type="button"
                id={`${uid}-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${uid}-a-${i}`}
                onClick={() => {
                  setOpen(isOpen ? null : i);
                  if (!isOpen) trackEvent("cta_click", { label: "faq_open", question: faq.q, placement: "home_faq" });
                }}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-xl px-5 py-3 text-left text-base font-bold text-[#231F20]"
              >
                <span>{faq.q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: DURATION.base, ease: EASE }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF3EE] text-[#E86439]"
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${uid}-a-${i}`}
                  role="region"
                  aria-labelledby={`${uid}-q-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: DURATION.base, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#333333]">{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
