import Link from "next/link";
import { ArrowLeft, Phone, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DEFAULT_CONTACT } from "@/lib/site-contact";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
    <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF3EE] text-[#E86439]">
        <Zap className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E86439]">
        404 · Page Not Found
      </p>
      <h1 className="font-display-brand mt-2 text-3xl text-[#196C2B] sm:text-5xl">
        Circuit Not Found
      </h1>
      <p className="mt-4 max-w-lg text-base text-[#333333]">
        The page you&apos;re looking for may have moved. Head back to the home page or call our
        Estero team directly — a real person answers.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center gap-2 rounded-md bg-[#196C2B] px-6 text-sm font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#12501F]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <a
          href={SITE_CONFIG.phoneHref}
          className="inline-flex h-12 items-center gap-2 rounded-md bg-[#E86439] px-6 text-sm font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#D94F1F]"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {SITE_CONFIG.phoneDisplay}
        </a>
      </div>
    </section>
      </main>
      <SiteFooter contact={DEFAULT_CONTACT} />
    </>
  );
}
