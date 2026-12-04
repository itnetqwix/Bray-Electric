import { SITE_CONFIG } from "@/data/site";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { ContactPopup } from "@/components/engagement/ContactPopup";
import { TopStrip } from "@/components/layout/TopStrip";
import { SiteContactProvider } from "@/components/layout/SiteContactProvider";
import { getSiteContact } from "@/lib/site-config";

const ELECTRICIAN_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Electrician",
  "@id": `${SITE_CONFIG.url}/#electrician`,
  name: SITE_CONFIG.name,
  url: SITE_CONFIG.url,
  logo: `${SITE_CONFIG.url}${SITE_CONFIG.logo.primary}`,
  image: `${SITE_CONFIG.url}${SITE_CONFIG.logo.primary}`,
  telephone: SITE_CONFIG.phoneDisplay,
  email: SITE_CONFIG.email,
  priceRange: "$$",
  description:
    "Licensed residential and commercial electrician serving Lee and Collier Counties, FL, and commercial projects statewide. FL LIC #EC13015864.",
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE_CONFIG.address.street,
    addressLocality: SITE_CONFIG.address.city,
    addressRegion: SITE_CONFIG.address.state,
    postalCode: SITE_CONFIG.address.zip,
    addressCountry: "US",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: SITE_CONFIG.address.geo.latitude,
    longitude: SITE_CONFIG.address.geo.longitude,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
  ],
  areaServed: [
    { "@type": "City", name: "Estero", addressRegion: "FL" },
    { "@type": "City", name: "Naples", addressRegion: "FL" },
    { "@type": "City", name: "Fort Myers", addressRegion: "FL" },
    { "@type": "City", name: "Cape Coral", addressRegion: "FL" },
    { "@type": "City", name: "Bonita Springs", addressRegion: "FL" },
    { "@type": "City", name: "Marco Island", addressRegion: "FL" },
  ],
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "Florida Electrical Contractor License",
    name: SITE_CONFIG.licenseNumber,
  },
  sameAs: SITE_CONFIG.socials.map((s) => s.href),
};

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const contact = await getSiteContact();
  return (
    <AnalyticsProvider>
      <MotionProvider>
      <SiteContactProvider value={contact}>
      <ScrollProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
            ...ELECTRICIAN_JSON_LD,
            telephone: contact.phoneDisplay,
            email: contact.email,
          }) }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#E86439] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      <TopStrip contact={contact} />
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter contact={contact} />
      <FloatingActions />
      <ContactPopup />
      </SiteContactProvider>
      </MotionProvider>
    </AnalyticsProvider>
  );
}
