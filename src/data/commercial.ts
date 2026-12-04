export interface CommercialService {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  iconName: "building" | "utensils" | "hard-hat" | "gauge" | "zap" | "clipboard";
  highlights: string[];
}

export const COMMERCIAL_DATA = {
  seo: {
    title: "Commercial Electrical Contractor — Florida Statewide | Bray Electric LLC",
    description:
      "Florida Electrical Contractor License #EC13015864. Commercial tenant improvements, restaurant & retail builds, ground-up construction, panel upgrades, and EV infrastructure statewide.",
  },
  hero: {
    eyebrow: "FL LIC #EC13015864 · Commercial Electrical Subcontractor",
    heading: "Commercial Electrical Contractor — Florida Statewide",
    description:
      "Bray Electric LLC holds Florida Electrical Contractor License #EC13015864 and is qualified for commercial electrical projects of all sizes across the state. We work directly with general contractors, property managers, developers, and business owners who need a licensed electrical subcontractor they can actually depend on. No excuses. No missed inspections. No budget surprises.",
    image: {
      src: "/images/commercial-hero.png",
      alt: "Commercial electrical blueprint planning and project coordination across Florida",
    },
    gcReadinessBadges: [
      "Full GL & Workers' Comp",
      "COI Before Mobilization",
      "Submittals, RFIs & ASIs On Time",
      "Daily Log Coordination",
    ],
  },
  services: [
    {
      id: "tenant-improvements",
      slug: "tenant-improvements",
      title: "Tenant Improvements",
      shortTitle: "Tenant Improvements",
      iconName: "building",
      description:
        "Full electrical scope on commercial TI projects: lighting, power distribution, data and low-voltage rough-in, panel work. We work to your GC schedule, file submittals and RFIs on time, and coordinate daily logs. Your PM doesn't chase us.",
      highlights: [
        "Lighting, power distribution & panel work",
        "Data & low-voltage rough-in",
        "On-time submittals, RFIs & daily logs",
      ],
    },
    {
      id: "restaurant-retail",
      slug: "restaurant-retail",
      title: "Restaurant & Retail Electrical Contractor",
      shortTitle: "Restaurant & Retail",
      iconName: "utensils",
      description:
        "Commercial kitchen wiring. Refrigeration and walk-in circuits. Exhaust and hood systems. Signage circuits. POS and network power. Opening a restaurant or retail space is a hundred small electrical decisions — we make them correctly the first time so your occupancy inspection passes clean.",
      highlights: [
        "Commercial kitchen, refrigeration & walk-in circuits",
        "Exhaust, hood systems & signage circuits",
        "POS & network power built to pass CO cleanly",
      ],
    },
    {
      id: "new-construction",
      slug: "new-construction",
      title: "New Construction Electrical",
      shortTitle: "New Construction",
      iconName: "hard-hat",
      description:
        "Ground-up commercial electrical from rough-in through final inspection. Bray Electric carries the license, the labor capacity, and the project systems to deliver on schedule and to spec statewide.",
      highlights: [
        "Ground-up rough-in through final inspection",
        "Licensed labor capacity statewide",
        "Delivered on schedule and to spec",
      ],
    },
    {
      id: "commercial-panels",
      slug: "commercial-panels",
      title: "Commercial Panel Upgrades & Service Upgrades Florida",
      shortTitle: "Commercial Panels & Service",
      iconName: "gauge",
      description:
        "Commercial panel replacements, service upgrades, meter can installs, utility coordination with FPL and every other Florida provider. Permitted, inspected, done right the first time.",
      highlights: [
        "Panel replacements & heavy service upgrades",
        "Meter can installs & utility coordination",
        "FPL & every Florida utility provider",
      ],
    },
    {
      id: "commercial-ev",
      slug: "commercial-ev",
      title: "EV Charging Infrastructure — Commercial Properties Florida",
      shortTitle: "Commercial EV Infrastructure",
      iconName: "zap",
      description:
        "Commercial EV charging for parking lots, retail, hospitality, and office campuses. Load management and dedicated service coordination as required. Permit filing with local AHJs. Bray Electric is a licensed EV infrastructure contractor statewide.",
      highlights: [
        "Parking lots, retail, hospitality & office campuses",
        "Load management & dedicated service coordination",
        "Permit filing with local Florida AHJs",
      ],
    },
    {
      id: "gc-developers",
      slug: "gc-developers",
      title: "Working with GCs & Developers",
      shortTitle: "GC & Developer Partnerships",
      iconName: "clipboard",
      description:
        "If you're a GC, developer, or property manager tired of chasing your electrical sub: Bray Electric shows up, communicates clearly, and finishes what we start. Full GL and Workers' Comp coverage. COI delivered before mobilization. Set up for professional project management from day one — submittals, RFIs, ASIs, and daily log coordination all handled without follow-up.",
      highlights: [
        "Full General Liability & Workers' Comp coverage",
        "Certificate of Insurance (COI) before mobilization",
        "Proactive PM coordination without follow-up",
      ],
    },
  ] satisfies CommercialService[],
  statewideCoverage: {
    eyebrow: "Statewide Florida Licensing · EC13015864",
    heading: "Commercial Service Area — Florida Statewide",
    ctaLabel: "Contact Us for a Commercial Quote",
    ctaHref: "/contact?type=commercial",
    tiers: [
      {
        label: "Home Base",
        markets: ["Southwest Florida (Lee & Collier Counties)"],
        detail: "Estero HQ with immediate mobilization across Naples, Fort Myers, Cape Coral, and Bonita Springs.",
      },
      {
        label: "Active Commercial Markets",
        markets: [
          "Tampa Bay",
          "Orlando",
          "Jacksonville",
          "Miami-Dade",
          "Palm Beach",
        ],
        detail: "Regular commercial buildouts, tenant improvements, and hospitality/retail electrical across Florida's core metros.",
      },
      {
        label: "Additional Coverage",
        markets: ["Space Coast", "Treasure Coast", "Panhandle (project-dependent)"],
        detail: "Scoped statewide mobilization for qualified commercial construction and service-upgrade projects.",
      },
      {
        label: "Multi-Site Rollouts",
        markets: ["Regional & Statewide Commercial Programs"],
        detail: "Contact us to discuss multi-location scope, standardization, and coordinated rollout scheduling.",
      },
    ],
  },
} as const;
