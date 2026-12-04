import "server-only";
import { unstable_cache } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, isDbConfigured, settings } from "@/db";
import {
  SITE_SETTINGS_KEY,
  SITE_SETTINGS_TAG,
  mergeContact,
  type SiteContact,
  type SiteOverrides,
} from "@/lib/site-contact";

const readOverrides = unstable_cache(
  async (): Promise<SiteOverrides | null> => {
    if (!isDbConfigured()) return null;
    try {
      const [row] = await getDb().select().from(settings).where(eq(settings.key, SITE_SETTINGS_KEY)).limit(1);
      return (row?.value as SiteOverrides | undefined) ?? null;
    } catch {
      return null; // never take the public site down because of the settings table
    }
  },
  ["site-overrides"],
  { tags: [SITE_SETTINGS_TAG], revalidate: 3600 }
);

/** Public contact details with any owner overrides applied. */
export async function getSiteContact(): Promise<SiteContact> {
  return mergeContact(await readOverrides());
}

export async function getRawSiteOverrides(): Promise<SiteOverrides> {
  if (!isDbConfigured()) return {};
  const [row] = await getDb().select().from(settings).where(eq(settings.key, SITE_SETTINGS_KEY)).limit(1);
  return (row?.value as SiteOverrides | undefined) ?? {};
}
