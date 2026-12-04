"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { motion } from "motion/react";
import { SPRING } from "@/lib/motion";
import { ArrowRight, Building2, Home } from "lucide-react";
import { ESTIMATE_SERVICES, SERVICE_CITIES, type EstimateType } from "@/data/home-extras";
import { trackEvent } from "@/lib/analytics/tracker";
import { cn } from "@/lib/cn";

const fieldCls =
  "h-12 w-full rounded-md border border-[#D8DCDF] bg-white px-3.5 text-[15px] font-medium text-[#231F20] shadow-sm focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/25";

/** One-glance estimate starter. Hands off to /contact with the answers prefilled. */
export function QuickEstimate() {
  const router = useRouter();
  const uid = useId();
  const [type, setType] = useState<EstimateType>("residential");
  const [service, setService] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");

  const services = ESTIMATE_SERVICES[type];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ type });
    if (service) params.set("service", service);
    if (city) params.set("city", city);
    if (phone.trim()) params.set("phone", phone.trim());
    trackEvent("cta_click", { label: "Quick Estimate", placement: "home_hero", type });
    router.push(`/contact?${params.toString()}#estimate`);
  };

  return (
    <form
      onSubmit={submit}
      aria-labelledby={`${uid}-title`}
      className="w-full rounded-2xl border border-white/20 bg-white p-5 shadow-[0_24px_60px_rgba(12,17,21,0.35)] sm:p-6"
    >
      <h2 id={`${uid}-title`} className="font-display-brand text-xl text-[#196C2B]">
        Get a free estimate
      </h2>
      <p className="mt-1 text-sm text-[#5C6268]">Same-business-day response from a real person.</p>

      <div
        role="radiogroup"
        aria-label="Property type"
        className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F1F2F3] p-1"
      >
        {(
          [
            ["residential", "Home", Home],
            ["commercial", "Business", Building2],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={type === value}
            onClick={() => {
              setType(value);
              setService("");
            }}
            className={cn(
              "relative inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-bold transition-colors",
              type === value ? "text-[#E86439]" : "text-[#5C6268] hover:text-[#231F20]"
            )}
          >
            {type === value && (
              <motion.span
                layoutId="qe-toggle"
                transition={SPRING}
                className="absolute inset-0 rounded-md bg-white shadow-sm"
                aria-hidden="true"
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor={`${uid}-service`} className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#231F20]">
            What do you need?
          </label>
          <select
            id={`${uid}-service`}
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={fieldCls}
          >
            <option value="">Choose a service</option>
            {services.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-city`} className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#231F20]">
              City
            </label>
            <select
              id={`${uid}-city`}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={fieldCls}
            >
              <option value="">Select city</option>
              {SERVICE_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="Other">Other (Florida)</option>
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-phone`} className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#231F20]">
              Phone
            </label>
            <input
              id={`${uid}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(239) 555-0123"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={fieldCls}
            />
          </div>
        </div>
      </div>

      <motion.button
        type="submit"
        whileTap={{ scale: 0.98 }}
        whileHover={{ y: -1 }}
        transition={SPRING}
        className="mt-5 inline-flex h-13 min-h-[52px] w-full items-center justify-center gap-2 rounded-md bg-[#E86439] px-6 btn-label text-white shadow-[0_10px_24px_rgba(232,100,57,0.35)] transition-all hover:bg-[#D94F1F] "
      >
        Continue
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </motion.button>
      <p className="mt-3 text-center text-xs text-[#5C6268]">Free estimate. No obligation.</p>
    </form>
  );
}
