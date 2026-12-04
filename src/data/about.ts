export interface CoreValue {
  id: string;
  title: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  accent: "orange" | "green";
  credential?: string;
}

export const ABOUT_DATA = {
  seo: {
    title: "About Bray Electric | Licensed SWFL Electrical Contractor",
    description:
      "Locally owned, fully licensed electrical contractor in Estero, FL (FL LIC #EC13015864). Meet the Bray Electric LLC team serving Southwest Florida and commercial projects statewide.",
  },
  hero: {
    eyebrow: "Estero, Florida · FL LIC #EC13015864",
    heading: "About Bray Electric LLC",
    subtitle: "Your Dependable Electrical Contractor in Southwest Florida",
    paragraphs: [
      "Bray Electric LLC is a locally owned, fully licensed electrical contractor based in Estero, Florida. We serve homeowners and businesses across Lee and Collier Counties, and take commercial work statewide. FL LIC #EC13015864.",
      "We started Bray Electric on a simple idea: the trades should be held to a higher standard — not just technically, but personally. Licensed, insured, and fully accountable for every job. More important than that, we treat every customer like a neighbor, because most of them are.",
      "Technology has taken over more and more of how we communicate, decide, and hire. We’ve chosen to go the other direction. At Bray Electric, the person answering the phone is someone who actually knows the jobs. Human relationships aren’t a feature — they’re the foundation.",
    ],
    image: {
      src: "/images/about-wiring.png",
      alt: "Clean residential electrical wiring crafted by Bray Electric LLC in Southwest Florida",
    },
  },
  valuesSection: {
    eyebrow: "Our Principles",
    heading: "What We Stand For",
    intro:
      "At Bray Electric, we hold ourselves to a higher standard — from the first call to the final walkthrough. We show up, do the job right, and stand behind our work.",
    values: [
      {
        id: "integrity",
        title: "Integrity",
        description:
          "We tell you what the job costs before we start. We don't inflate, pad, or cut corners. Your trust is worth more to us than any single job.",
      },
      {
        id: "craftsmanship",
        title: "Craftsmanship",
        description:
          "Every connection, every conduit run, every panel label. We do it right because we're putting our name on it and your family is depending on it.",
      },
      {
        id: "accountability",
        title: "Accountability",
        description:
          "If something isn't right, we come back and fix it. No runaround, no voicemail loops. The job is not done until you are satisfied.",
      },
      {
        id: "service",
        title: "Service",
        description:
          "We are grateful for every call. Small job or large, we bring the same level of care and professionalism to every customer who chooses Bray Electric.",
      },
      {
        id: "patriotism",
        title: "Patriotism",
        description:
          "We are proudly American and proudly Floridian. We support our community, our veterans, and the working families that make Southwest Florida home.",
      },
      {
        id: "dependability",
        title: "Dependability",
        description:
          "'Your Dependable Electrical Partner' is not a marketing slogan. It is a commitment we make to every customer, every job, every time.",
      },
    ] satisfies CoreValue[],
  },
  teamSection: {
    eyebrow: "Real People Behind Every Job",
    heading: "Meet Our Team",
    subtitle:
      "When you call Bray Electric, you work directly with the owners, master electricians, and local team accountable for your project.",
    members: [
      {
        id: "tim-bray",
        name: "Tim Bray",
        role: "Master Electrician / Owner",
        initials: "TB",
        accent: "orange",
        credential: "Master Electrician · FL LIC #EC13015864",
      },
      {
        id: "steven-maranz",
        name: "Steven Maranz",
        role: "Business Manager / Owner",
        initials: "SM",
        accent: "green",
        credential: "Operations & Client Delivery",
      },
      {
        id: "kate-johnson",
        name: "Kate Johnson",
        role: "Administrative Manager",
        initials: "KJ",
        accent: "orange",
        credential: "Scheduling, Permitting & Dispatch",
      },
      {
        id: "cody-marshall",
        name: "Cody Marshall",
        role: "Master Electrician",
        initials: "CM",
        accent: "green",
        credential: "Field Leadership & Inspections",
      },
    ] satisfies TeamMember[],
  },
  localAccountability: {
    eyebrow: "Rooted in Estero, FL",
    heading: "Local Electrician — Local Ownership. Local Accountability.",
    body: "When you hire Bray Electric, you’re not calling a national franchise or a dispatch center three states away. You’re calling a Florida-licensed contractor whose business address, reputation, and pride are all tied to this community. We know Collier and Lee County building codes. We know FPL’s interconnection process. This isn’t electrical work done by someone passing through — it’s work done by people who live here, whose kids go to school here, whose trucks you’ve probably already seen in your neighborhood.",
    image: {
      src: "/images/service-surge-protection.jpg",
      alt: "Bray Electric technician serving Southwest Florida neighborhoods",
    },
    highlights: [
      "Collier & Lee County building code expertise",
      "Direct FPL interconnection & utility coordination",
      "Zero national call centers or outsourced dispatchers",
    ],
  },
  closingCta: {
    heading: "Ready to work with a local electrician you can trust?",
    subcopy: "Call (239)-299-9886 or request a free estimate today.",
    ctaLabel: "Request a Free Estimate",
    ctaHref: "/contact",
  },
} as const;
