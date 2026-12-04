"use client";

import { createContext, useContext } from "react";
import { DEFAULT_CONTACT, type SiteContact } from "@/lib/site-contact";

const Ctx = createContext<SiteContact>(DEFAULT_CONTACT);

export function SiteContactProvider({ value, children }: { value: SiteContact; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteContact(): SiteContact {
  return useContext(Ctx);
}
