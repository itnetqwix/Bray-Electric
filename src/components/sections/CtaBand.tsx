import { ArrowRight, Phone } from "lucide-react";
import { getSiteContact } from "@/lib/site-config";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { Reveal } from "@/components/motion/Reveal";

interface CtaBandProps {
  heading: string;
  description: string;
  cta: { label: string; href: string };
  placement: string;
  tone?: "orange" | "green";
}

/** The one shared "next step" block that closes every page. */
export async function CtaBand({ heading, description, cta, placement, tone = "orange" }: CtaBandProps) {
  const contact = await getSiteContact();
  const bg = tone === "green" ? "bray-green-facets" : "bray-orange-facets";
  const primary =
    tone === "green"
      ? "bg-[#E86439] text-white hover:bg-[#D94F1F]"
      : "bg-white text-[#231F20] hover:bg-[#0C1115] hover:text-white";

  return (
    <section className={`${bg} section text-white`}>
      <Reveal className="container-site max-w-4xl text-center">
        <h2 className="h-section text-white">{heading}</h2>
        <p className="lead mx-auto mt-4 max-w-2xl text-white/95">{description}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <TrackedLink
            href={cta.href}
            eventName="cta_click"
            eventProps={{ label: cta.label, placement }}
            className={`btn-label inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-8 shadow-lg transition-all sm:w-auto ${primary}`}
          >
            <span>{cta.label}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </TrackedLink>
          <TrackedLink
            href={contact.phoneHref}
            eventName="phone_call_click"
            eventProps={{ placement }}
            className="btn-label inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border-2 border-white px-8 text-white transition-colors hover:bg-white hover:text-[#231F20] sm:w-auto"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{contact.phoneDisplay}</span>
          </TrackedLink>
        </div>
      </Reveal>
    </section>
  );
}
