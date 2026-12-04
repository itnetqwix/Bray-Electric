export const CONTACT_DATA = {
  seo: {
    title: "Contact Bray Electric | (239)-299-9886 | Naples & Fort Myers",
    description:
      "Call (239)-299-9886, email info@BrayElectricFL.com, or request a free residential or commercial electrical estimate online. Real person response same business day.",
  },
  hero: {
    eyebrow: "Same-Business-Day Response · Estero, FL",
    heading: "LET US MOVE YOU INTO THE LIGHT!",
    mainOfficeTitle: "Main Office",
    image: {
      src: "/images/contact-hero.jpg",
      alt: "Bray Electric commercial and residential electrical professionals in Florida",
    },
  },
  intro: {
    heading: "Contact Bray Electric",
    description:
      "Thank you for considering Bray Electric. Call us, text us, or fill out the form above — a real person responds the same business day during hours. Residential service calls are usually scheduled within the same week.",
  },
  officeCards: [
    {
      id: "email",
      title: "Office Email",
      value: "info@BrayElectricFL.com",
      href: "mailto:info@BrayElectricFL.com",
      actionType: "email" as const,
    },
    {
      id: "phone",
      title: "Office Phone",
      value: "(239)-299-9886",
      href: "tel:+12392999886",
      actionType: "phone" as const,
    },
    {
      id: "location",
      title: "Office Location",
      value: "Estero, FL 33928 | Serving all of Lee & Collier Counties",
      href: null,
      actionType: "location" as const,
    },
    {
      id: "hours",
      title: "Office Hours",
      value: "Hours: 8am–5pm. Monday–Friday",
      href: null,
      actionType: "hours" as const,
    },
  ],
  formOptions: {
    residentialServices: [
      { value: "panel-upgrades", label: "Electrical Panel Upgrade / Inspection" },
      { value: "generator-installation", label: "Generator / Transfer Switch / Battery" },
      { value: "ev-charger", label: "Level 2 EV Charger Installation" },
      { value: "surge-protection", label: "Whole-Home Surge Protection ($300–$600)" },
      { value: "lighting-fans-outlets", label: "Ceiling Fans, Lighting & Outlets" },
      { value: "other-residential", label: "General Residential Service Call" },
    ],
    commercialServices: [
      { value: "tenant-improvements", label: "Tenant Improvements (TI)" },
      { value: "restaurant-retail", label: "Restaurant & Retail Electrical" },
      { value: "new-construction", label: "New Construction Electrical" },
      { value: "commercial-panels", label: "Commercial Panel / Service Upgrade" },
      { value: "commercial-ev", label: "Commercial EV Charging Infrastructure" },
      { value: "gc-developers", label: "GC / Developer / Multi-Site Bid" },
    ],
    timelines: [
      { value: "asap", label: "As soon as possible (Same Week)" },
      { value: "2-weeks", label: "Within 2 weeks" },
      { value: "30-days", label: "Within 30 days" },
      { value: "planning", label: "Planning / Bid Phase" },
    ],
  },
} as const;
