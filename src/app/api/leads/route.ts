import { after, NextResponse } from "next/server";
import { z } from "zod";
import { CONTACT_DATA } from "@/data/contact";
import { createLead, notifyNewLead, generateRef, phoneDigits } from "@/lib/server/lead-service";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, isSameOrigin } from "@/lib/server/request";

export const runtime = "nodejs";

const clean = (max: number) => z.string().trim().max(max).default("");

const schema = z.object({
  projectType: z.enum(["residential", "commercial"]),
  service: z.string().trim().min(1).max(80),
  city: clean(120),
  placement: z.enum(["form", "popup"]).default("form"),
  timeline: clean(60),
  notes: clean(2000),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  phone: clean(40),
  email: clean(200),
  company: clean(160),
  urgent: z.boolean().default(false),
  attribution: z
    .object({
      source: clean(60),
      medium: clean(60),
      campaign: clean(80),
      landingPath: clean(200),
    })
    .default({ source: "direct", medium: "none", campaign: "", landingPath: "" }),
  website: z.string().max(200).optional(), // honeypot
});

function serviceLabel(projectType: "residential" | "commercial", service: string): string {
  const options =
    projectType === "commercial"
      ? CONTACT_DATA.formOptions.commercialServices
      : CONTACT_DATA.formOptions.residentialServices;
  return options.find((o) => o.value === service)?.label ?? service;
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!rateLimit(`lead:${clientIp(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Please call us at (239) 299-9886." },
      { status: 429 }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your details." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  // Honeypot: pretend success, store nothing.
  if (data.website) {
    return NextResponse.json({ ok: true, ref: generateRef() });
  }

  // The full form needs a city; the short popup form deliberately does not.
  if (data.placement !== "popup" && data.city.length < 2) {
    return NextResponse.json({ error: "Please enter your city or neighborhood." }, { status: 400 });
  }

  const email = data.email.toLowerCase();
  if (!data.phone && !email) {
    return NextResponse.json({ error: "Please provide a phone number or email." }, { status: 400 });
  }
  if (email && !z.email().safeParse(email).success) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }
  if (data.phone && (phoneDigits(data.phone).length < 7 || phoneDigits(data.phone).length > 15)) {
    return NextResponse.json({ error: "That phone number doesn't look right." }, { status: 400 });
  }

  try {
    const { lead, duplicate } = await createLead({
      projectType: data.projectType,
      service: data.service,
      serviceLabel: serviceLabel(data.projectType, data.service),
      city: data.city,
      timeline: data.timeline,
      notes: data.notes,
      name: data.name,
      email,
      phone: data.phone,
      company: data.company,
      urgent: data.urgent,
      source: data.placement === "popup" ? "website-popup" : data.attribution.source || "direct",
      medium:
        data.placement === "popup"
          ? `${data.attribution.source || "direct"} / ${data.attribution.medium || "none"}`
          : data.attribution.medium || "none",
      campaign: data.attribution.campaign,
      landingPath: data.attribution.landingPath,
    });
    if (!duplicate) after(() => notifyNewLead(lead));
    return NextResponse.json({ ok: true, ref: lead.ref });
  } catch (err) {
    console.error("POST /api/leads failed", err);
    return NextResponse.json(
      { error: "We couldn't save your request. Please call (239) 299-9886." },
      { status: 500 }
    );
  }
}
