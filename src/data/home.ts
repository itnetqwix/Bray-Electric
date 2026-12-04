export const HOME_DATA = {
  seo: {
    title: "Licensed Electrician Naples & Fort Myers | Bray Electric LLC",
    description:
      "Bray Electric LLC — licensed residential & commercial electrician serving Collier and Lee Counties, FL. Honest service. Call (239)-299-9886",
  },
  hero: {
    eyebrow: "Licensed Electrical Contractor · Serving Lee & Collier Counties · FL LIC #EC13015864",
    headline: "YOUR DEPENDABLE ELECTRICAL PARTNER",
    description:
      "Bray Electric is a family-run, licensed electrical contractor based in Estero, Florida. We serve homeowners across Lee and Collier Counties and take commercial projects statewide. When you call, a real person answers. When we schedule you, we show up. When we finish a job, we stand behind it. That’s what dependable looks like — and it’s the only way we know how to work.",
    primaryCta: {
      label: "Request a Free Estimate",
      href: "/contact",
    },
    secondaryCta: {
      label: "Learn About Us",
      href: "/about",
    },
    heroImage: {
      src: "/images/hero-pendant-lighting.png",
      alt: "Modern architectural pendant lighting installed by Bray Electric LLC in Southwest Florida",
    },
    trustHighlights: [
      { label: "Florida Licensed", value: "FL LIC #EC13015864" },
      { label: "Residential Dispatch", value: "Same-Week Service" },
      { label: "Commercial Scope", value: "Florida Statewide" },
      { label: "Direct Answer", value: "Real Person, No Call Center" },
    ],
  },
  whyChoose: {
    eyebrow: "Why Southwest Florida Chooses Us",
    heading: "Why Southwest Florida Chooses Bray Electric",
    pillars: [
      {
        id: "licensed-by-the-book",
        title: "Licensed & By the Book",
        description:
          "FL LIC #EC13015864. Every job permitted where required. No shortcuts, no workarounds. Your family's safety isn't something we gamble with.",
        image: "/images/licensed-by-the-book.png",
        imageAlt:
          "Licensed Florida electrician inspecting code-compliant electrical wiring and breaker panel",
        badge: "Permitted & Code Compliant",
      },
      {
        id: "human-first",
        title: "Human First",
        description:
          "You talk to a real person. A licensed electrician shows up — not a dispatcher, not a call-center tech. The trades have gotten impersonal. We're going the other direction.",
        image: "/images/client-handshake.jpg",
        imageAlt:
          "Bray Electric licensed electrician shaking hands with a Southwest Florida homeowner",
        badge: "People Over Algorithms",
      },
    ],
  },
  noShortcuts: {
    eyebrow: "Craftsmanship & Accountability",
    heading: "No Shortcuts: Licensed SWFL Home Services",
    paragraphs: [
      "Licensed and by the book, we proudly serve Southwest Florida — the place we call home. Every job is fully permitted where required, with no shortcuts or workarounds, because your family’s safety isn’t something we gamble with.",
      "We put people first. When you call, you talk to a real person — not a dispatcher. We show up when we say we will, communicate clearly, and treat reliability as the standard.",
      "In a trade that’s grown impersonal, we bring back craftsmanship, accountability, and genuine service — because your home deserves real people.",
    ],
    standards: [
      "Permits pulled & filed with Lee and Collier County AHJs",
      "Upfront pricing before any work begins — zero surprises",
      "Clean job sites with respect for your home and schedule",
      "Locally owned & based in Estero, FL 33928",
    ],
  },
  residentialShowcase: {
    eyebrow: "Homeowners · Lee & Collier Counties",
    heading: "Residential Electrical Services Across Lee & Collier Counties",
    description:
      "Panel upgrades, generator installations, EV chargers, ceiling fans, GFCI outlets, whole-home surge protection — if it runs on electricity in your home, Bray Electric is licensed and equipped to take care of it. Same-week service on most residential calls across Lee and Collier Counties.",
    cta: {
      label: "See Residential Services",
      href: "/residential-electrician-naples-fl",
    },
    image: {
      src: "/images/residential-swfl.png",
      alt: "Residential electrical service and panel work across Lee and Collier Counties, Florida",
    },
    quickTags: [
      "200A Panel Upgrades",
      "Storm Generators",
      "Level 2 EV Chargers",
      "Whole-Home Surge ($300–$600)",
      "Lighting & Ceiling Fans",
    ],
  },
  commercialShowcase: {
    eyebrow: "General Contractors · Developers · Business Owners",
    heading: "Commercial Electrical Contractor — Florida Statewide",
    description:
      "Bray Electric holds Florida Electrical Contractor License #EC13015864 and is qualified for commercial projects of all sizes across the state. Tenant improvements, restaurant electrical, retail builds, new construction, and panel upgrades — we deliver on schedule and keep the build moving.",
    cta: {
      label: "See Commercial Services",
      href: "/commercial-electrician-florida-bray-electric-llc",
    },
    image: {
      src: "/images/commercial-panel-maintenance.png",
      alt: "Commercial electrical panel and power distribution maintenance across Florida",
    },
    quickTags: [
      "Tenant Improvements",
      "Restaurant & Retail",
      "Ground-Up Construction",
      "COI Before Mobilization",
      "Commercial EV Infrastructure",
    ],
  },
  finalCta: {
    heading: "Ready to Get Started? Call Bray Electric Today.",
    subcopy:
      "Speak directly with our Estero team during business hours or request a free residential or commercial estimate online.",
    ctaLabel: "Request a Free Estimate",
    ctaHref: "/contact",
  },
} as const;
