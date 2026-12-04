export interface ResidentialService {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  highlight?: string;
  description: string;
  image: string;
  imageAlt: string;
  bullets: string[];
}

export interface ServiceCommunity {
  name: string;
  county: "Collier County" | "Lee County";
  zipHint: string;
}

export const RESIDENTIAL_DATA = {
  seo: {
    title: "Residential Electrician Naples & Fort Myers | Bray Electric",
    description:
      "Licensed residential electrician across Lee & Collier Counties, FL. Panel upgrades, generators, Level 2 EV chargers, surge protection ($300–$600), fans, lighting & outlets.",
  },
  hero: {
    eyebrow: "Residential Services · Lee & Collier Counties",
    heading: "Residential Electrician — Naples, Fort Myers & All of Southwest Florida",
    description:
      "Bray Electric handles residential electrical work across Lee and Collier Counties — panel upgrades, generator installations, EV chargers, ceiling fans, GFCI outlets, and whole-home surge protection. Licensed, insured, locally owned, and usually available the same week you call.",
    image: {
      src: "/images/residential-hero.png",
      alt: "Modern residential interior lighting installed in Southwest Florida",
    },
  },
  services: [
    {
      id: "lighting-fans-outlets",
      slug: "lighting-fans-outlets",
      title: "Ceiling Fans, Lighting & Outlets",
      shortTitle: "Lighting, Fans & Outlets",
      highlight: "Clean Installs · Zero Mess",
      description:
        "Ceiling fans (installation or replacement), vanity lights, recessed cans, dimmers, smart switches, outdoor fixtures, landscape lighting, GFCI outlets, USB receptacles, 240V appliance circuits, and outlets added anywhere you need one. Clean installs — no drywall damage, no mess left behind.",
      image: "/images/service-lighting-fans.png",
      imageAlt: "Licensed Bray Electric technician installing residential lighting and switches",
      bullets: [
        "Ceiling fans, recessed cans, dimmers & smart switches",
        "Outdoor & landscape lighting fixtures",
        "GFCI outlets, USB receptacles & 240V appliance circuits",
      ],
    },
    {
      id: "panel-upgrades",
      slug: "panel-upgrades",
      title: "Electrical Panel Upgrades & Inspections",
      shortTitle: "Panel Upgrades & Inspections",
      highlight: "Permits Filed By Bray",
      description:
        "Aging panels. Tripped breakers. Zinsco or Federal Pacific replacements. Full electrical inspections with written reports. We upgrade 100A and 150A panels to 200A service for modern home loads — EVs, heat pumps, induction ranges, whole-home generators. Permits filed and pulled by Bray Electric in both Lee and Collier Counties. No homeowner paperwork.",
      image: "/images/service-panel-upgrade.jpg",
      imageAlt: "200A residential electrical breaker panel upgrade and inspection",
      bullets: [
        "100A/150A to 200A heavy-up service upgrades",
        "Zinsco & Federal Pacific (FPE) hazard replacements",
        "Written inspection reports & Lee/Collier permitting handled",
      ],
    },
    {
      id: "generator-installation",
      slug: "generator-installation",
      title: "Generator Installation — Ready Before the Next Storm",
      shortTitle: "Storm Generator & Battery",
      highlight: "Hurricane Season Ready",
      description:
        "Don't wait until the next storm is 48 hours out. Bray Electric installs generator inlet boxes, manual and automatic transfer switches, and whole-home generator hookups across Lee and Collier Counties. We also install battery storage systems for homeowners who want to stay powered when the grid goes down — no generator required.",
      image: "/images/service-generator.jpg",
      imageAlt: "Home backup generator transfer switch and storm-ready electrical hookup",
      bullets: [
        "Generator inlet boxes & manual / automatic transfer switches",
        "Whole-home standby generator electrical hookups",
        "Home battery storage system installations",
      ],
    },
    {
      id: "ev-charger",
      slug: "ev-charger",
      title: "EV Charger Installation — Level 2, Dedicated Circuit, Permit Included",
      shortTitle: "Level 2 EV Chargers",
      highlight: "Most Jobs Done in 2–4 Hrs",
      description:
        "Level 2 EV charger installation on dedicated 50A circuits. Tesla, Ford, GM, Rivian, universal — all major EV brands supported. Future-ready conduit for garage additions and new construction. Most jobs completed in 2–4 hours.",
      image: "/images/service-ev-charger.jpg",
      imageAlt: "Level 2 home EV wall charger installed on a dedicated 50A circuit",
      bullets: [
        "Dedicated 50A Level 2 circuits with permit included",
        "Tesla, Ford, GM, Rivian & universal chargers supported",
        "Future-ready conduit runs completed in 2–4 hours",
      ],
    },
    {
      id: "surge-protection",
      slug: "surge-protection",
      title: "Whole-Home Surge Protection — Florida's Most Overlooked Upgrade",
      shortTitle: "Whole-Home Surge Protection",
      highlight: "$300–$600 Installed",
      description:
        "Voltage spikes during grid restoration after a storm kill more appliances than the storm itself — refrigerators, HVAC compressors, TVs, computers, anything plugged in. A Type 2 surge protector installed at your main panel protects everything for less than most people spend on a single replacement appliance. $300–$600 installed. Every Florida home should have one.",
      image: "/images/service-surge-protection.jpg",
      imageAlt: "Type 2 whole-home surge protection installed at main Florida electrical panel",
      bullets: [
        "Type 2 surge protection mounted at your main panel",
        "Protects HVAC compressors, refrigerators & electronics",
        "Transparent pricing: $300–$600 installed",
      ],
    },
  ] satisfies ResidentialService[],
  serviceArea: {
    eyebrow: "Local Southwest Florida Coverage",
    heading: "Our Residential Service Area — Lee & Collier Counties, Florida",
    subtitle:
      "Based in Estero (33928), our licensed residential electricians provide same-week service throughout Lee and Collier Counties.",
    communities: [
      { name: "Naples", county: "Collier County", zipHint: "34102–34120" },
      { name: "Marco Island", county: "Collier County", zipHint: "34145" },
      { name: "Fort Myers", county: "Lee County", zipHint: "33901–33919" },
      { name: "Cape Coral", county: "Lee County", zipHint: "33904–33993" },
      { name: "Bonita Springs", county: "Lee County", zipHint: "34134–34135" },
      { name: "Estero", county: "Lee County", zipHint: "33928 (Home Base)" },
      { name: "Lehigh Acres", county: "Lee County", zipHint: "33936–33976" },
      { name: "Fort Myers Beach", county: "Lee County", zipHint: "33931" },
      { name: "Golden Gate Estates", county: "Collier County", zipHint: "34117–34120" },
      { name: "Orangetree", county: "Collier County", zipHint: "34120" },
      { name: "Ave Maria", county: "Collier County", zipHint: "34142" },
      { name: "Pelican Bay", county: "Collier County", zipHint: "34108" },
      { name: "North Naples", county: "Collier County", zipHint: "34109–34110" },
      { name: "East Naples", county: "Collier County", zipHint: "34112–34114" },
      { name: "Lely Resort", county: "Collier County", zipHint: "34113" },
      { name: "Fiddler's Creek", county: "Collier County", zipHint: "34114" },
    ] satisfies ServiceCommunity[],
  },
  cta: {
    heading: "Schedule Your Residential Electrician Service Call",
    description:
      "Most residential service calls can be scheduled within the same week. Call us directly at (239)-299-9886 or request an estimate online. We respond same day during business hours.",
    ctaLabel: "Request a Free Estimate",
    ctaHref: "/contact?type=residential",
  },
} as const;
