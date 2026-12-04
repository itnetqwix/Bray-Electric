import { Megaphone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import type { SiteContact } from "@/lib/site-contact";

/** Slim, non-sticky credential strip above the header. Shows the owner's announcement when set. */
export function TopStrip({ contact }: { contact: SiteContact }) {
  if (contact.announcement) {
    return (
      <div className="bg-[#E86439] text-white" role="status">
        <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-bold sm:px-6 sm:text-sm lg:px-8">
          <Megaphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{contact.announcement}</span>
        </p>
      </div>
    );
  }
  return (
    <div className="bg-[#0C1115] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-4 px-4 py-1.5 text-[11px] sm:justify-between sm:px-6 sm:text-xs lg:px-8">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <ShieldCheck className="h-3.5 w-3.5 text-[#61CE70]" aria-hidden="true" />
          {SITE_CONFIG.licenseDisplay}
        </span>
        <span className="hidden text-white/80 sm:inline">{contact.serviceSummary}</span>
      </div>
    </div>
  );
}
