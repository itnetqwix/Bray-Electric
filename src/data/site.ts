export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const SITE_CONFIG = {
  name: "Bray Electric LLC",
  shortName: "Bray Electric",
  tagline: "Your Dependable Electrical Partner",
  licenseNumber: "EC13015864",
  licenseDisplay: "FL LIC #EC13015864",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.brayelectricfl.com",
  phoneDisplay: "(239)-299-9886",
  phoneHref: "tel:+12392999886",
  email: "info@BrayElectricFL.com",
  emailHref: "mailto:info@BrayElectricFL.com",
  address: {
    street: "17628 Kinzie Ln",
    city: "Estero",
    state: "FL",
    zip: "33928",
    short: "Estero, FL 33928",
    full: "17628 Kinzie Ln, Estero, FL 33928",
    serviceTag: "Estero, FL 33928 | Serving all of Lee & Collier Counties",
    geo: {
      latitude: 26.4381,
      longitude: -81.8064,
    },
  },
  hours: "Hours: 8am–5pm, Monday–Friday",
  hoursShort: "Mon–Fri: 8am–5pm",
  serviceSummary: "Serving Lee & Collier Counties · Commercial Statewide",
  responsePromise: "Same-business-day response · Same-week residential scheduling",
  footerQuote:
    "In a world of automation and algorithms, we believe the most important technology is still the handshake.",
  copyright: "© 2026 Bray Electric LLC. All Rights Reserved.",
  socials: [
    {
      name: "Facebook",
      href: "https://www.facebook.com/brayelectricflorida",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/company/bray-electric-florida",
    },
  ],
  logo: {
    primary: "/images/bray-logo.png",
    footer: "/images/bray-logo-footer.png",
    alt: "Bray Electric LLC Logo",
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Residential", href: "/residential-electrician-naples-fl" },
    {
      label: "Commercial",
      href: "/commercial-electrician-florida-bray-electric-llc",
    },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],
} as const;
