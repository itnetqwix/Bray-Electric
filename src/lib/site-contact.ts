import { SITE_CONFIG } from "@/data/site";

export const SITE_SETTINGS_KEY = "site";
export const SITE_SETTINGS_TAG = "site-settings";

/** Fields the owner can edit from the admin (everything else stays in src/data/site.ts). */
export interface SiteContact {
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  hours: string;
  hoursShort: string;
  serviceSummary: string;
  announcement: string;
}

export type SiteOverrides = Partial<
  Pick<SiteContact, "phoneDisplay" | "email" | "hours" | "hoursShort" | "serviceSummary" | "announcement">
>;

export const DEFAULT_CONTACT: SiteContact = {
  phoneDisplay: SITE_CONFIG.phoneDisplay,
  phoneHref: SITE_CONFIG.phoneHref,
  email: SITE_CONFIG.email,
  emailHref: SITE_CONFIG.emailHref,
  hours: SITE_CONFIG.hours,
  hoursShort: SITE_CONFIG.hoursShort,
  serviceSummary: SITE_CONFIG.serviceSummary,
  announcement: "",
};

export function phoneToHref(display: string): string {
  const digits = display.replace(/\D/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return `tel:${digits}`;
}

export function mergeContact(overrides: SiteOverrides | null | undefined): SiteContact {
  const o = overrides ?? {};
  const phoneDisplay = o.phoneDisplay?.trim() || DEFAULT_CONTACT.phoneDisplay;
  const email = o.email?.trim() || DEFAULT_CONTACT.email;
  return {
    phoneDisplay,
    phoneHref: o.phoneDisplay?.trim() ? phoneToHref(phoneDisplay) : DEFAULT_CONTACT.phoneHref,
    email,
    emailHref: `mailto:${email}`,
    hours: o.hours?.trim() || DEFAULT_CONTACT.hours,
    hoursShort: o.hoursShort?.trim() || DEFAULT_CONTACT.hoursShort,
    serviceSummary: o.serviceSummary?.trim() || DEFAULT_CONTACT.serviceSummary,
    announcement: o.announcement?.trim() || "",
  };
}
