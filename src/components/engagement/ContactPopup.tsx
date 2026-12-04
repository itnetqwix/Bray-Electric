"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { CheckCircle2, Phone, X } from "lucide-react";
import { CONTACT_DATA } from "@/data/contact";
import { useSiteContact } from "@/components/layout/SiteContactProvider";
import { trackEvent } from "@/lib/analytics/tracker";
import { submitLead } from "@/lib/leads/client";
import { DURATION, EASE, SPRING } from "@/lib/motion";
import {
  addActiveMs,
  isPopupSuppressed,
  markPopupShown,
  POPUP_DELAY_MS,
  suppressPopup,
} from "@/lib/popup";

const TICK_MS = 1000;
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Service = { type: "residential" | "commercial"; value: string; label: string };

const SERVICES: Service[] = [
  ...CONTACT_DATA.formOptions.residentialServices.map((s) => ({ type: "residential" as const, ...s })),
  ...CONTACT_DATA.formOptions.commercialServices.map((s) => ({ type: "commercial" as const, ...s })),
];

const fieldCls =
  "mt-1.5 h-12 w-full rounded-lg border border-[#D4D8DC] bg-white px-3.5 text-[15px] text-[#231F20] placeholder:text-[#777777] focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/20 aria-[invalid=true]:border-[#B83E14]";
const labelCls = "block text-xs font-bold uppercase tracking-wider text-[#333333]";

function isBlockedByOtherUi(): boolean {
  if (document.querySelector('[aria-modal="true"]')) return true;
  if (document.body.style.overflow === "hidden") return true; // mobile menu open
  const el = document.activeElement;
  // Never interrupt someone who is typing.
  return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}

export function ContactPopup() {
  const pathname = usePathname();
  const contact = useSiteContact();
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string }>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceKey, setServiceKey] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const onContactPage = pathname.startsWith("/contact");
  const doneRef = useRef(false);
  doneRef.current = !!ref;

  // ---- Trigger: count active time across pages, open once the threshold is reached ----
  useEffect(() => {
    if (open || onContactPage) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    if (isPopupSuppressed()) return;

    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible" || !document.hasFocus()) return;
      if (isPopupSuppressed()) {
        window.clearInterval(id);
        return;
      }
      const total = addActiveMs(TICK_MS);
      if (total < POPUP_DELAY_MS || isBlockedByOtherUi()) return;
      window.clearInterval(id);
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      markPopupShown();
      trackEvent("popup_shown", { afterMs: total });
      setOpen(true);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [open, onContactPage, pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const close = useCallback(
    (reason: "x" | "escape" | "backdrop" | "no_thanks" | "swipe" | "submitted") => {
      suppressPopup();
      if (reason !== "submitted") trackEvent("popup_dismissed", { reason });
      setOpen(false);
    },
    []
  );

  // ---- Modal behavior: scroll lock, focus management, Escape, focus trap ----
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>("input[name='name']")?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(doneRef.current ? "submitted" : "escape");
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const nodes = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (n) => n.offsetParent !== null
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, [open, close]);

  // Auto-close the confirmation.
  useEffect(() => {
    if (!ref) return;
    const t = window.setTimeout(() => setOpen(false), 7000);
    return () => window.clearTimeout(t);
  }, [ref]);

  const onSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    const errs: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) errs.name = "Please enter your name.";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) errs.phone = "Enter a phone number we can reach you on.";
    setFieldErrors(errs);
    if (errs.name || errs.phone) return;

    const picked = SERVICES.find((s) => `${s.type}:${s.value}` === serviceKey);
    setSubmitting(true);
    setError("");
    const res = await submitLead({
      projectType: picked?.type ?? "residential",
      service: picked?.value ?? "other-residential",
      serviceLabel: picked?.label ?? "General Residential Service Call",
      city: "",
      timeline: "",
      notes: notes.trim(),
      name: name.trim(),
      phone: phone.trim(),
      email: "",
      company: "",
      urgent: false,
      website: honeypot,
      placement: "popup",
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    suppressPopup();
    trackEvent("popup_submitted", { service: picked?.value ?? "unspecified" });
    setRef(res.ref);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) close("swipe");
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            key="backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base }}
            onClick={() => close(ref ? "submitted" : "backdrop")}
            className="absolute inset-0 bg-[#0C1115]/60 backdrop-blur-[3px]"
          />

          <motion.div
            key="panel"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.94, y: 16 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={isMobile ? { duration: 0.42, ease: EASE } : SPRING}
            drag={isMobile ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={onDragEnd}
            className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_30px_80px_rgba(12,17,21,0.45)] sm:max-w-md sm:rounded-2xl sm:p-8"
          >
            {isMobile && (
              <span
                aria-hidden="true"
                className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-[#D4D8DC]"
              />
            )}
            <button
              type="button"
              onClick={() => close(ref ? "submitted" : "x")}
              aria-label="Close"
              className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#5C6268] transition-colors hover:bg-[#F1F2F3] hover:text-[#231F20]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {ref ? (
              <div role="status" className="py-4 text-center">
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ ...SPRING, delay: 0.1 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ECF6EE] text-[#196C2B]"
                >
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </motion.span>
                <h2 id={`${uid}-title`} className="h-card mt-4 text-[#196C2B]">
                  Thanks, {name.trim().split(" ")[0]}. We have your request.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#333333]">
                  A real person from our Estero team will call you back the same business day (
                  {contact.hoursShort}).
                </p>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#5C6268]">
                  Ref {ref}
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <p className="eyebrow text-[#E86439]">Free estimate</p>
                <h2 id={`${uid}-title`} className="h-card mt-1 pr-8 text-[#196C2B]">
                  Want a free estimate?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#333333]">
                  Leave your number and a real person will call you back the same business day.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor={`${uid}-name`} className={labelCls}>
                      Name
                    </label>
                    <input
                      id={`${uid}-name`}
                      name="name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={fieldErrors.name ? `${uid}-name-err` : undefined}
                      className={fieldCls}
                    />
                    {fieldErrors.name && (
                      <p id={`${uid}-name-err`} role="alert" className="mt-1.5 text-xs font-semibold text-[#B83E14]">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor={`${uid}-phone`} className={labelCls}>
                      Phone
                    </label>
                    <input
                      id={`${uid}-phone`}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="(239) 555-0123"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      aria-invalid={!!fieldErrors.phone}
                      aria-describedby={fieldErrors.phone ? `${uid}-phone-err` : undefined}
                      className={fieldCls}
                    />
                    {fieldErrors.phone && (
                      <p id={`${uid}-phone-err`} role="alert" className="mt-1.5 text-xs font-semibold text-[#B83E14]">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor={`${uid}-service`} className={labelCls}>
                      What do you need? <span className="font-medium normal-case tracking-normal text-[#5C6268]">(optional)</span>
                    </label>
                    <select
                      id={`${uid}-service`}
                      value={serviceKey}
                      onChange={(e) => setServiceKey(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Choose a service</option>
                      <optgroup label="Home">
                        {SERVICES.filter((s) => s.type === "residential").map((s) => (
                          <option key={s.value} value={`${s.type}:${s.value}`}>
                            {s.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Business">
                        {SERVICES.filter((s) => s.type === "commercial").map((s) => (
                          <option key={s.value} value={`${s.type}:${s.value}`}>
                            {s.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`${uid}-notes`} className={labelCls}>
                      Anything we should know? <span className="font-medium normal-case tracking-normal text-[#5C6268]">(optional)</span>
                    </label>
                    <textarea
                      id={`${uid}-notes`}
                      rows={2}
                      maxLength={500}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D4D8DC] bg-white px-3.5 py-3 text-[15px] text-[#231F20] focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/20"
                    />
                  </div>

                  {/* Honeypot */}
                  <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-lg bg-[#FFF3EE] px-3.5 py-2.5 text-sm font-semibold text-[#B83E14]">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.98 }}
                  className="btn-label mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-[#E86439] px-6 text-white shadow-[0_10px_24px_rgba(232,100,57,0.35)] transition-colors hover:bg-[#D94F1F] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? "Sending..." : "Call me back"}
                </motion.button>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <a
                    href={contact.phoneHref}
                    onClick={() => trackEvent("phone_call_click", { placement: "popup" })}
                    className="inline-flex min-h-[44px] items-center gap-2 font-bold text-[#196C2B] hover:text-[#12501F]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Or call {contact.phoneDisplay}
                  </a>
                  <button
                    type="button"
                    onClick={() => close("no_thanks")}
                    className="inline-flex min-h-[44px] items-center px-2 font-semibold text-[#5C6268] underline-offset-4 hover:text-[#231F20] hover:underline"
                  >
                    No thanks
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
