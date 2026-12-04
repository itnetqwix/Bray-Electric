"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Loader2,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { CONTACT_DATA } from "@/data/contact";
import { SITE_CONFIG } from "@/data/site";
import { submitLead } from "@/lib/leads/client";
import { AnimatePresence, motion } from "motion/react";
import { DURATION, EASE, SPRING } from "@/lib/motion";
import { markFormStarted } from "@/lib/popup";
import { useSiteContact } from "@/components/layout/SiteContactProvider";
import { trackEvent } from "@/lib/analytics/tracker";
import { cn } from "@/lib/cn";

type ProjectType = "residential" | "commercial";
type FieldName = "city" | "name" | "contact" | "phone" | "email";
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function digits(v: string) {
  return v.replace(/\D/g, "");
}

function validate(
  values: { city: string; name: string; phone: string; email: string },
  only?: FieldName[]
): FieldErrors {
  const errors: FieldErrors = {};
  const want = (f: FieldName) => !only || only.includes(f);
  if (want("city") && values.city.trim().length < 2) {
    errors.city = "Enter your city or neighborhood (e.g., Naples, Estero).";
  }
  if (want("name") && values.name.trim().length < 2) {
    errors.name = "Enter your full name so we know who to ask for.";
  }
  if (want("phone") && values.phone.trim() && digits(values.phone).length < 10) {
    errors.phone = "Enter a 10-digit phone number.";
  }
  if (want("email") && values.email.trim() && !EMAIL_RE.test(values.email.trim())) {
    errors.email = "That email address doesn't look right.";
  }
  if (want("contact") && !values.phone.trim() && !values.email.trim()) {
    errors.contact = "Add a phone number or email so we can reply.";
  }
  return errors;
}

const inputClass =
  "mt-1.5 h-12 w-full rounded-lg border border-[#D4D8DC] bg-white px-3.5 text-sm text-[#231F20] placeholder:text-[#777777] focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/20 aria-[invalid=true]:border-[#B83E14]";
const labelClass = "block text-xs font-bold uppercase tracking-wider text-[#333333]";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <motion.p
      id={id}
      role="alert"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.fast, ease: EASE }}
      className="mt-1.5 text-xs font-semibold text-[#B83E14]"
    >
      {message}
    </motion.p>
  );
}

export function EstimateForm() {
  const contact = useSiteContact();
  const searchParams = useSearchParams();
  const initialType: ProjectType =
    searchParams.get("type") === "commercial" ? "commercial" : "residential";

  // A valid ?service= (e.g. from the home page quick estimate) means step 1 is already answered.
  const [step, setStep] = useState<1 | 2>(() => {
    const requested = searchParams.get("service");
    const list =
      initialType === "commercial"
        ? CONTACT_DATA.formOptions.commercialServices
        : CONTACT_DATA.formOptions.residentialServices;
    return requested && list.some((o) => o.value === requested) ? 2 : 1;
  });
  const [projectType, setProjectType] = useState<ProjectType>(initialType);
  const [service, setService] = useState<string>(() => {
    const requested = searchParams.get("service");
    const list =
      initialType === "commercial"
        ? CONTACT_DATA.formOptions.commercialServices
        : CONTACT_DATA.formOptions.residentialServices;
    return list.some((o) => o.value === requested) && requested ? requested : list[0].value;
  });
  const [urgent, setUrgent] = useState(false);
  const [timeline, setTimeline] = useState<string>(CONTACT_DATA.formOptions.timelines[0].value);
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(searchParams.get("phone") ?? "");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const startedRef = useRef(false);

  const serviceOptions =
    projectType === "commercial"
      ? CONTACT_DATA.formOptions.commercialServices
      : CONTACT_DATA.formOptions.residentialServices;
  const serviceLabel = serviceOptions.find((o) => o.value === service)?.label ?? service;

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    markFormStarted();
    trackEvent("form_start", { projectType, service });
  };

  const choosePropertyType = (type: ProjectType) => {
    markStarted();
    setProjectType(type);
    const list =
      type === "commercial"
        ? CONTACT_DATA.formOptions.commercialServices
        : CONTACT_DATA.formOptions.residentialServices;
    setService(list[0].value);
  };

  const blurValidate = (field: FieldName) => {
    const result = validate({ city, name, phone, email }, [field]);
    setErrors((prev) => ({ ...prev, [field]: result[field] }));
  };

  const goToStep2 = () => {
    markStarted();
    trackEvent("form_step_complete", { step: 1, projectType, service, urgent });
    setStep(2);
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    markStarted();
    const result = validate({ city, name, phone, email });
    setErrors(result);
    const firstError = Object.keys(result)[0];
    if (firstError) {
      trackEvent("form_validation_error", { step: 2, field: firstError });
      return;
    }

    setSubmitting(true);
    setServerError("");
    const res = await submitLead({
      projectType,
      service,
      serviceLabel,
      city: city.trim(),
      timeline: urgent ? "asap" : timeline,
      notes: details.trim(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      company: company.trim(),
      urgent,
      website: honeypot,
    });
    setSubmitting(false);
    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    setSubmittedRef(res.ref);
  };

  if (submittedRef) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: DURATION.slow, ease: EASE }}
        className="rounded-2xl border border-[#196C2B]/25 bg-white p-6 text-[#231F20] shadow-2xl sm:p-8"
        role="status"
      >
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ ...SPRING, delay: 0.15 }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECF6EE] text-[#196C2B]"
        >
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </motion.div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[#196C2B]">
          Request received · Ref {submittedRef}
        </p>
        <h2 className="h-section mt-1">
          Thank you, {name.trim().split(" ")[0]}!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#333333]">
          A real person on our Estero team will reach out the <strong>same business day</strong>{" "}
          ({contact.hoursShort}).
        </p>

        <ol className="mt-5 space-y-3 text-sm">
          {[
            { icon: ClipboardCheck, title: "We review your request", text: "We look at scope, location and timing." },
            { icon: Phone, title: "We call or text you", text: "Quick questions so the quote is accurate." },
            { icon: CalendarCheck, title: "We schedule your visit", text: "Residential visits are usually the same week." },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF3EE] text-[#E86439]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-bold">{title}</span>
                <span className="text-[#5C6268]">{text}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={contact.phoneHref}
            onClick={() => trackEvent("phone_call_click", { placement: "estimate_confirmation" })}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E86439] px-5 btn-label text-white hover:bg-[#D94F1F]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {contact.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedRef(null);
              setStep(1);
              setDetails("");
              setUrgent(false);
              startedRef.current = false;
            }}
            className="inline-flex min-h-[44px] items-center rounded-md border border-[#E2E4E6] px-4 text-xs font-bold hover:border-[#231F20]"
          >
            Submit another request
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/25 bg-white p-5 text-[#231F20] shadow-[0_24px_60px_rgba(12,17,21,0.32)] sm:p-8">
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E4E6] pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E86439]">
            Free estimate · Step {step} of 2
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold">
            {step === 1 ? "What do you need done?" : "Where and how do we reach you?"}
          </h2>
        </div>
        <div
          className="flex items-center gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={2}
          aria-valuenow={step}
          aria-label="Form progress"
        >
          <span className="relative block h-2 w-20 overflow-hidden rounded-full bg-[#E9E9E9]">
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full bg-[#E86439]"
              initial={false}
              animate={{ width: step === 1 ? "50%" : "100%" }}
              transition={SPRING}
            />
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <AnimatePresence mode="wait" initial={false}>
        {step === 1 ? (
          <motion.div key="s1" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: DURATION.base, ease: EASE }} className="space-y-5">
            <fieldset>
              <legend className={labelClass}>Property type</legend>
              <div className="mt-2 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Property type">
                {(
                  [
                    { value: "residential", label: "Residential", icon: Home, on: "border-[#E86439] bg-[#FFF3EE] text-[#E86439]" },
                    { value: "commercial", label: "Commercial", icon: Building2, on: "border-[#196C2B] bg-[#ECF6EE] text-[#196C2B]" },
                  ] as const
                ).map(({ value, label, icon: Icon, on }) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={projectType === value}
                    onClick={() => choosePropertyType(value)}
                    className={cn(
                      "flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-2 px-3 text-sm font-bold transition-all",
                      projectType === value ? on : "border-[#E2E4E6] bg-white text-[#333333] hover:border-[#231F20]/40"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={labelClass}>Service needed</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Service needed">
                {serviceOptions.map((opt) => {
                  const selected = service === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        markStarted();
                        setService(opt.value);
                      }}
                      className={cn(
                        "flex min-h-[52px] items-center gap-2.5 rounded-lg border-2 px-3 py-2 text-left text-[13px] font-semibold leading-snug transition-all",
                        selected
                          ? projectType === "commercial"
                            ? "border-[#196C2B] bg-[#ECF6EE] text-[#12501F]"
                            : "border-[#E86439] bg-[#FFF3EE] text-[#B83E14]"
                          : "border-[#E2E4E6] bg-white hover:border-[#231F20]/40"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                          selected ? "border-current" : "border-[#B8BEC3]"
                        )}
                        aria-hidden="true"
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-current" />}
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3.5 transition-colors",
                urgent ? "border-[#B83E14] bg-[#FFF3EE]" : "border-[#E2E4E6] hover:border-[#231F20]/30"
              )}
            >
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => {
                  markStarted();
                  setUrgent(e.target.checked);
                }}
                className="mt-1 h-4 w-4 accent-[#B83E14]"
              />
              <span className="text-sm">
                <span className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4 text-[#B83E14]" aria-hidden="true" />
                  This is urgent (outage, sparking, burning smell)
                </span>
                <span className="mt-0.5 block text-xs text-[#5C6268]">
                  For active safety hazards, call{" "}
                  <a href={contact.phoneHref} className="font-bold text-[#B83E14] underline">
                    {contact.phoneDisplay}
                  </a>{" "}
                  now and, if anyone is in danger, 911.
                </span>
              </span>
            </label>

            <button
              type="button"
              onClick={goToStep2}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E86439] px-6 btn-label text-white shadow-[0_8px_20px_rgba(232,100,57,0.3)] transition-colors hover:bg-[#D94F1F]"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: DURATION.base, ease: EASE }} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="estimate-phone" className={labelClass}>
                  Phone
                </label>
                <input
                  id="estimate-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => blurValidate("phone")}
                  aria-invalid={Boolean(errors.phone || errors.contact)}
                  aria-describedby="estimate-phone-error estimate-contact-error"
                  placeholder="(239) 555-0199"
                  className={inputClass}
                />
                <FieldError id="estimate-phone-error" message={errors.phone} />
              </div>
              <div>
                <label htmlFor="estimate-name" className={labelClass}>
                  Full name <span className="text-[#E86439]">*</span>
                </label>
                <input
                  id="estimate-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => blurValidate("name")}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby="estimate-name-error"
                  placeholder="Your name"
                  className={inputClass}
                />
                <FieldError id="estimate-name-error" message={errors.name} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="estimate-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="estimate-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => blurValidate("email")}
                  aria-invalid={Boolean(errors.email || errors.contact)}
                  aria-describedby="estimate-email-error estimate-contact-error"
                  placeholder="you@example.com"
                  className={inputClass}
                />
                <FieldError id="estimate-email-error" message={errors.email} />
              </div>
              <div>
                <label htmlFor="estimate-city" className={labelClass}>
                  City / community <span className="text-[#E86439]">*</span>
                </label>
                <input
                  id="estimate-city"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onBlur={() => blurValidate("city")}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby="estimate-city-error"
                  placeholder={projectType === "residential" ? "Naples, Estero, Fort Myers" : "Tampa, Orlando, Naples"}
                  className={inputClass}
                />
                <FieldError id="estimate-city-error" message={errors.city} />
              </div>
            </div>
            <FieldError id="estimate-contact-error" message={errors.contact} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {projectType === "commercial" && (
                <div>
                  <label htmlFor="estimate-company" className={labelClass}>
                    Company / GC
                  </label>
                  <input
                    id="estimate-company"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company or GC"
                    className={inputClass}
                  />
                </div>
              )}
              <div className={projectType === "commercial" ? "" : "sm:col-span-2"}>
                <label htmlFor="estimate-timeline" className={labelClass}>
                  Preferred timeline
                </label>
                <select
                  id="estimate-timeline"
                  value={urgent ? "asap" : timeline}
                  disabled={urgent}
                  onChange={(e) => setTimeline(e.target.value)}
                  className={cn(inputClass, "font-medium disabled:bg-[#F7F7F7]")}
                >
                  {CONTACT_DATA.formOptions.timelines.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="estimate-details" className={labelClass}>
                Project notes (optional)
              </label>
              <textarea
                id="estimate-details"
                rows={3}
                value={details}
                maxLength={2000}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Panel size, EV charger model, generator details, or commercial scope..."
                className="mt-1.5 w-full rounded-lg border border-[#D4D8DC] p-3.5 text-sm placeholder:text-[#777777] focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/20"
              />
            </div>

            {/* Honeypot: hidden from people, tempting to bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="estimate-website">Website</label>
              <input
                id="estimate-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {serverError && (
              <p role="alert" className="rounded-md bg-[#FFF3EE] px-3.5 py-2.5 text-xs font-semibold text-[#B83E14]">
                {serverError}
              </p>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setServerError("");
                  setStep(1);
                }}
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-lg border border-[#D4D8DC] px-5 text-xs font-bold uppercase tracking-wider hover:border-[#231F20]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#196C2B] px-6 btn-label text-white shadow-[0_8px_20px_rgba(25,108,43,0.3)] transition-colors hover:bg-[#12501F] disabled:opacity-70"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{submitting ? "Sending" : "Request free estimate"}</span>
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        <div className="flex items-center gap-2 pt-1 text-[11px] text-[#5C6268]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#196C2B]" aria-hidden="true" />
          <span>
            Direct to our Estero office · {SITE_CONFIG.licenseDisplay} · Same-business-day reply.
          </span>
        </div>
      </form>
    </div>
  );
}
