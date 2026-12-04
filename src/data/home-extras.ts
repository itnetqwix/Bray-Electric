import { CONTACT_DATA } from "@/data/contact";
import { RESIDENTIAL_DATA } from "@/data/residential";

export type EstimateType = "residential" | "commercial";

export const ESTIMATE_SERVICES: Record<EstimateType, ReadonlyArray<{ value: string; label: string }>> = {
  residential: CONTACT_DATA.formOptions.residentialServices,
  commercial: CONTACT_DATA.formOptions.commercialServices,
};

export const SERVICE_CITIES = RESIDENTIAL_DATA.serviceArea.communities.map((c) => c.name);

export type ServiceIconKey = "panel" | "generator" | "ev" | "surge" | "lighting" | "service" | "commercial";

export const HOME_SERVICES: ReadonlyArray<{
  id: string;
  type: EstimateType;
  icon: ServiceIconKey;
  title: string;
  blurb: string;
  detailHref: string;
}> = [
  {
    id: "panel-upgrades",
    type: "residential",
    icon: "panel",
    title: "Panel Upgrades & Inspections",
    blurb: "200A service upgrades, breaker replacements and safety inspections for older homes.",
    detailHref: "/residential-electrician-naples-fl#panel-upgrades",
  },
  {
    id: "generator-installation",
    type: "residential",
    icon: "generator",
    title: "Storm Generators & Battery",
    blurb: "Standby generators, transfer switches and battery backup, permitted and installed.",
    detailHref: "/residential-electrician-naples-fl#generator-installation",
  },
  {
    id: "ev-charger",
    type: "residential",
    icon: "ev",
    title: "Level 2 EV Chargers",
    blurb: "Fast home charging with a dedicated circuit, installed to code.",
    detailHref: "/residential-electrician-naples-fl#ev-charger",
  },
  {
    id: "surge-protection",
    type: "residential",
    icon: "surge",
    title: "Whole-Home Surge Protection",
    blurb: "Protect appliances and electronics from Florida lightning. Typically $300–$600.",
    detailHref: "/residential-electrician-naples-fl#surge-protection",
  },
  {
    id: "lighting-fans-outlets",
    type: "residential",
    icon: "lighting",
    title: "Lighting, Fans & Outlets",
    blurb: "Ceiling fans, lighting upgrades, GFCI outlets and everyday repairs.",
    detailHref: "/residential-electrician-naples-fl",
  },
  {
    id: "tenant-improvements",
    type: "commercial",
    icon: "commercial",
    title: "Commercial & Tenant Build-Outs",
    blurb: "TI, restaurant and retail electrical, and new construction anywhere in Florida.",
    detailHref: "/commercial-electrician-florida-bray-electric-llc",
  },
];

export const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Tell us what you need",
    body: "Call, or send the quick estimate form. It takes about a minute.",
  },
  {
    step: "2",
    title: "A real person responds",
    body: "Expect a call back the same business day to scope the job and set a time.",
  },
  {
    step: "3",
    title: "Upfront price, then we show up",
    body: "You approve the price before work starts. A licensed electrician arrives when scheduled.",
  },
  {
    step: "4",
    title: "Done right and permitted",
    body: "Clean job site, permits filed where required, and we stand behind the work.",
  },
] as const;

export const HOME_FAQS = [
  {
    q: "Are you licensed and insured?",
    a: "Yes. Bray Electric LLC is a Florida licensed electrical contractor, FL LIC #EC13015864, and we pull permits wherever the work requires them. A certificate of insurance is available on request for commercial projects.",
  },
  {
    q: "How quickly can you come out?",
    a: "Most residential service calls are scheduled within the same week. We respond to every request the same business day during office hours, Monday to Friday, 8am to 5pm.",
  },
  {
    q: "Do you give estimates before starting work?",
    a: "Yes. Estimates are free, and you will always have a price before any work begins, with no surprises on the final invoice.",
  },
  {
    q: "What areas do you serve?",
    a: "Homeowners across Lee and Collier Counties, including Estero, Naples, Fort Myers, Cape Coral, Bonita Springs and Marco Island. We take commercial projects statewide.",
  },
  {
    q: "Do you handle commercial and new-construction work?",
    a: "Yes. Tenant improvements, restaurant and retail electrical, new construction and commercial panel upgrades, for general contractors, developers and business owners.",
  },
  {
    q: "Will I talk to a real person?",
    a: "Yes. When you call, a real person from our Estero team answers, not a call center.",
  },
] as const;
