import "server-only";
import { randomBytes } from "node:crypto";
import { and, desc, eq, gte, or } from "drizzle-orm";
import { activities, contacts, getDb, leads, settings, type Lead, type ProjectType } from "@/db";

export interface NewLeadInput {
  projectType: ProjectType;
  service: string;
  serviceLabel: string;
  city: string;
  timeline: string;
  notes: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  urgent: boolean;
  source: string;
  medium: string;
  campaign: string;
  landingPath: string;
  userId?: string | null;
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRef(): string {
  const bytes = randomBytes(6);
  let out = "";
  for (const b of bytes) out += REF_ALPHABET[b % REF_ALPHABET.length];
  return `BRAY-${out}`;
}

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** Finds an existing contact by email or phone, else creates one. */
export async function findOrCreateContact(input: {
  name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  type: ProjectType;
  source: string;
}): Promise<string> {
  const db = getDb();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();

  const conditions = [];
  if (email) conditions.push(eq(contacts.email, email));
  if (phone) conditions.push(eq(contacts.phone, phone));

  if (conditions.length > 0) {
    const [existing] = await db
      .select({ id: contacts.id })
      .from(contacts)
      .where(or(...conditions))
      .limit(1);
    if (existing) return existing.id;
  }

  const [created] = await db
    .insert(contacts)
    .values({
      name: input.name,
      email,
      phone,
      company: input.company,
      city: input.city,
      type: input.type,
      source: input.source,
    })
    .returning({ id: contacts.id });
  return created.id;
}

/** Creates a lead (+ contact link + timeline entry). Returns an existing lead for rapid duplicates. */
export async function createLead(input: NewLeadInput): Promise<{ lead: Lead; duplicate: boolean }> {
  const db = getDb();
  const email = input.email.trim().toLowerCase();

  // Duplicate guard: same person + service within 10 minutes.
  const since = new Date(Date.now() - 10 * 60 * 1000);
  const identity = [];
  if (email) identity.push(eq(leads.email, email));
  if (input.phone) identity.push(eq(leads.phone, input.phone));
  if (identity.length > 0) {
    const [dupe] = await db
      .select()
      .from(leads)
      .where(and(or(...identity), eq(leads.service, input.service), gte(leads.createdAt, since)))
      .orderBy(desc(leads.createdAt))
      .limit(1);
    if (dupe) return { lead: dupe, duplicate: true };
  }

  const contactId = await findOrCreateContact({
    name: input.name,
    email,
    phone: input.phone,
    company: input.company,
    city: input.city,
    type: input.projectType,
    source: input.source,
  });

  const [lead] = await db
    .insert(leads)
    .values({
      ref: generateRef(),
      contactId,
      projectType: input.projectType,
      service: input.service,
      serviceLabel: input.serviceLabel,
      city: input.city,
      timeline: input.timeline,
      notes: input.notes,
      name: input.name,
      email,
      phone: input.phone,
      company: input.company,
      urgent: input.urgent,
      source: input.source,
      medium: input.medium,
      campaign: input.campaign,
      landingPath: input.landingPath,
    })
    .returning();

  await db.insert(activities).values({
    leadId: lead.id,
    contactId,
    userId: input.userId ?? null,
    type: "created",
    body: input.userId ? "Lead added manually" : "Estimate request submitted on the website",
  });

  return { lead, duplicate: false };
}

/** Optional email alert via Resend; silently skipped when not configured. */
export async function notifyNewLead(lead: Lead): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  let to = process.env.LEAD_NOTIFY_EMAIL;
  try {
    const [row] = await getDb().select().from(settings).where(eq(settings.key, "notifications")).limit(1);
    const fromDb = (row?.value as { leadEmails?: string } | undefined)?.leadEmails;
    if (fromDb?.trim()) to = fromDb;
  } catch {
    // fall back to env
  }
  if (!to) return;

  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || "";
  const lines = [
    `${lead.urgent ? "URGENT - " : ""}New ${lead.projectType} estimate request (${lead.ref})`,
    "",
    `Name: ${lead.name}`,
    `Phone: ${lead.phone || "-"}`,
    `Email: ${lead.email || "-"}`,
    lead.company ? `Company: ${lead.company}` : "",
    `Service: ${lead.serviceLabel}`,
    `City: ${lead.city}`,
    `Timeline: ${lead.timeline}`,
    lead.notes ? `Notes: ${lead.notes}` : "",
    `Source: ${lead.source} / ${lead.medium}`,
    adminUrl ? `\nOpen in admin: ${adminUrl}/leads?lead=${lead.id}` : "",
  ].filter(Boolean);

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEAD_FROM_EMAIL || "Bray Electric <onboarding@resend.dev>",
        to: to.split(",").map((s) => s.trim()),
        subject: `${lead.urgent ? "[URGENT] " : ""}New estimate request: ${lead.name} (${lead.serviceLabel})`,
        text: lines.join("\n"),
      }),
    });
  } catch (err) {
    console.error("Lead notification failed", err);
  }
}
