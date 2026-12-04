"use server";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  CONTACT_STATUSES,
  LEAD_STATUSES,
  PROJECT_TYPES,
  activities,
  contacts,
  getDb,
  leads,
  tasks,
} from "@/db";
import { requireRole, requireUser } from "@/lib/auth/session";
import { createLead, findOrCreateContact } from "@/lib/server/lead-service";

export type ActionResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const id = z.uuid();
const optionalEmail = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address.");
const phoneField = z
  .string()
  .trim()
  .max(40)
  .refine((v) => v === "" || (v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15), "Enter a valid phone number.");
const dollars = z.number().min(0).max(100_000_000);
const toCents = (v: number) => Math.round(v * 100);

/* ------------------------------------------------------------------ */
/* Leads                                                               */
/* ------------------------------------------------------------------ */

const leadPatchSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    email: optionalEmail,
    phone: phoneField,
    company: z.string().trim().max(160),
    city: z.string().trim().max(120),
    serviceLabel: z.string().trim().min(1).max(160),
    projectType: z.enum(PROJECT_TYPES),
    timeline: z.string().trim().max(60),
    notes: z.string().trim().max(4000),
    urgent: z.boolean(),
    valueDollars: dollars,
    lostReason: z.string().trim().max(300),
    assigneeId: id.nullable(),
  })
  .partial()
  .strict();

export async function updateLeadAction(leadId: string, patch: unknown): Promise<ActionResult> {
  await requireUser();
  if (!id.safeParse(leadId).success) return fail("Invalid lead.");
  const parsed = leadPatchSchema.safeParse(patch);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid value.");

  const { valueDollars, email, ...rest } = parsed.data;
  const values: Record<string, unknown> = { ...rest, updatedAt: new Date() };
  if (email !== undefined) values.email = email.toLowerCase();
  if (valueDollars !== undefined) values.valueCents = toCents(valueDollars);
  if (Object.keys(values).length === 1) return { ok: true };

  const res = await getDb().update(leads).set(values).where(eq(leads.id, leadId)).returning({ id: leads.id });
  return res.length ? { ok: true } : fail("Lead not found.");
}

export async function setLeadStatusAction(
  leadId: string,
  status: string,
  lostReason?: string
): Promise<ActionResult> {
  const user = await requireUser();
  const parsedStatus = z.enum(LEAD_STATUSES).safeParse(status);
  if (!id.safeParse(leadId).success || !parsedStatus.success) return fail("Invalid request.");

  const db = getDb();
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) return fail("Lead not found.");
  if (lead.status === parsedStatus.data) return { ok: true };

  const now = new Date();
  await db
    .update(leads)
    .set({
      status: parsedStatus.data,
      updatedAt: now,
      firstContactedAt: lead.firstContactedAt ?? (parsedStatus.data === "new" ? null : now),
      lostReason: parsedStatus.data === "lost" ? (lostReason ?? lead.lostReason) : lead.lostReason,
    })
    .where(eq(leads.id, leadId));

  await db.insert(activities).values({
    leadId,
    contactId: lead.contactId,
    userId: user.id,
    type: parsedStatus.data === "estimate_sent" ? "estimate_sent" : "status_change",
    body: `Status changed from ${lead.status.replace("_", " ")} to ${parsedStatus.data.replace("_", " ")}`,
  });

  if (lead.contactId) {
    if (parsedStatus.data === "won") {
      await db.update(contacts).set({ status: "customer", updatedAt: now }).where(eq(contacts.id, lead.contactId));
    } else if (parsedStatus.data !== "new") {
      await db
        .update(contacts)
        .set({ status: "contacted", lastContactedAt: now, updatedAt: now })
        .where(and(eq(contacts.id, lead.contactId), eq(contacts.status, "prospect")));
    }
  }
  return { ok: true };
}

const newLeadSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  phone: phoneField,
  email: optionalEmail,
  company: z.string().trim().max(160).default(""),
  city: z.string().trim().max(120).default(""),
  projectType: z.enum(PROJECT_TYPES),
  serviceLabel: z.string().trim().min(1, "Describe the service.").max(160),
  notes: z.string().trim().max(4000).default(""),
  source: z.string().trim().max(60).default("phone"),
  valueDollars: dollars.default(0),
});

export async function createLeadAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = newLeadSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid lead.");
  const d = parsed.data;
  if (!d.phone && !d.email) return fail("Add a phone number or email.");

  const { lead } = await createLead({
    projectType: d.projectType,
    service: "manual",
    serviceLabel: d.serviceLabel,
    city: d.city,
    timeline: "",
    notes: d.notes,
    name: d.name,
    email: d.email.toLowerCase(),
    phone: d.phone,
    company: d.company,
    urgent: false,
    source: d.source,
    medium: "manual",
    campaign: "",
    landingPath: "",
    userId: user.id,
  });
  if (d.valueDollars > 0) {
    await getDb().update(leads).set({ valueCents: toCents(d.valueDollars) }).where(eq(leads.id, lead.id));
  }
  return { ok: true, id: lead.id };
}

export async function deleteLeadAction(leadId: string): Promise<ActionResult> {
  await requireRole("owner");
  if (!id.safeParse(leadId).success) return fail("Invalid lead.");
  await getDb().delete(leads).where(eq(leads.id, leadId));
  return { ok: true };
}

export async function bulkLeadStatusAction(ids: string[], status: string): Promise<ActionResult> {
  await requireUser();
  const parsed = z.object({ ids: z.array(id).min(1).max(200), status: z.enum(LEAD_STATUSES) }).safeParse({ ids, status });
  if (!parsed.success) return fail("Invalid request.");
  for (const leadId of parsed.data.ids) {
    const r = await setLeadStatusAction(leadId, parsed.data.status);
    if (!r.ok) return r;
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Activities (notes, calls, emails)                                   */
/* ------------------------------------------------------------------ */

const logSchema = z.object({
  leadId: id.optional(),
  contactId: id.optional(),
  type: z.enum(["note", "call", "email"]),
  body: z.string().trim().min(1, "Write something first.").max(4000),
});

export async function logActivityAction(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = logSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid entry.");
  const d = parsed.data;
  if (!d.leadId && !d.contactId) return fail("Missing target.");

  const db = getDb();
  let contactId = d.contactId ?? null;
  const now = new Date();

  if (d.leadId) {
    const [lead] = await db.select().from(leads).where(eq(leads.id, d.leadId)).limit(1);
    if (!lead) return fail("Lead not found.");
    contactId = lead.contactId;
    if (d.type !== "note") {
      await db
        .update(leads)
        .set({
          updatedAt: now,
          firstContactedAt: lead.firstContactedAt ?? now,
          status: lead.status === "new" ? "contacted" : lead.status,
        })
        .where(eq(leads.id, d.leadId));
    }
  }

  await db.insert(activities).values({
    leadId: d.leadId ?? null,
    contactId,
    userId: user.id,
    type: d.type,
    body: d.body,
  });

  if (contactId && d.type !== "note") {
    await db
      .update(contacts)
      .set({
        lastContactedAt: now,
        updatedAt: now,
        status: sql`case when ${contacts.status} = 'prospect' then 'contacted' else ${contacts.status} end`,
      })
      .where(eq(contacts.id, contactId));
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Tasks                                                               */
/* ------------------------------------------------------------------ */

const taskSchema = z.object({
  leadId: id.optional(),
  contactId: id.optional(),
  title: z.string().trim().min(1, "Describe the follow-up.").max(200),
  dueAt: z.string().trim().optional(), // yyyy-mm-dd
});

export async function createTaskAction(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = taskSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid task.");
  const d = parsed.data;
  let contactId = d.contactId ?? null;
  if (d.leadId && !contactId) {
    const [lead] = await getDb().select({ contactId: leads.contactId }).from(leads).where(eq(leads.id, d.leadId)).limit(1);
    contactId = lead?.contactId ?? null;
  }
  const dueAt = d.dueAt && /^\d{4}-\d{2}-\d{2}$/.test(d.dueAt) ? new Date(`${d.dueAt}T17:00:00-05:00`) : null;
  await getDb().insert(tasks).values({
    leadId: d.leadId ?? null,
    contactId,
    assigneeId: user.id,
    title: d.title,
    dueAt,
  });
  return { ok: true };
}

export async function toggleTaskAction(taskId: string, done: boolean): Promise<ActionResult> {
  await requireUser();
  if (!id.safeParse(taskId).success) return fail("Invalid task.");
  await getDb().update(tasks).set({ doneAt: done ? new Date() : null }).where(eq(tasks.id, taskId));
  return { ok: true };
}

export async function deleteTaskAction(taskId: string): Promise<ActionResult> {
  await requireUser();
  if (!id.safeParse(taskId).success) return fail("Invalid task.");
  await getDb().delete(tasks).where(eq(tasks.id, taskId));
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Contacts                                                            */
/* ------------------------------------------------------------------ */

const tagSchema = z.string().trim().min(1).max(30);

const contactPatchSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    email: optionalEmail,
    phone: phoneField,
    company: z.string().trim().max(160),
    type: z.enum(PROJECT_TYPES),
    address: z.string().trim().max(240),
    city: z.string().trim().max(120),
    tags: z.array(tagSchema).max(20),
    notes: z.string().trim().max(6000),
    status: z.enum(CONTACT_STATUSES),
    source: z.string().trim().max(60),
    lifetimeValueDollars: dollars,
  })
  .partial()
  .strict();

export async function updateContactAction(contactId: string, patch: unknown): Promise<ActionResult> {
  await requireUser();
  if (!id.safeParse(contactId).success) return fail("Invalid contact.");
  const parsed = contactPatchSchema.safeParse(patch);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid value.");

  const { lifetimeValueDollars, email, tags, ...rest } = parsed.data;
  const values: Record<string, unknown> = { ...rest, updatedAt: new Date() };
  if (email !== undefined) values.email = email.toLowerCase();
  if (tags !== undefined) values.tags = Array.from(new Set(tags.map((t) => t.toLowerCase())));
  if (lifetimeValueDollars !== undefined) values.lifetimeValueCents = toCents(lifetimeValueDollars);

  const res = await getDb().update(contacts).set(values).where(eq(contacts.id, contactId)).returning({ id: contacts.id });
  return res.length ? { ok: true } : fail("Contact not found.");
}

const newContactSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  phone: phoneField.default(""),
  email: optionalEmail.default(""),
  company: z.string().trim().max(160).default(""),
  type: z.enum(PROJECT_TYPES).default("residential"),
  city: z.string().trim().max(120).default(""),
  source: z.string().trim().max(60).default("manual"),
  status: z.enum(CONTACT_STATUSES).default("contacted"),
});

export async function createContactAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const parsed = newContactSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid contact.");
  const d = parsed.data;
  if (!d.phone && !d.email) return fail("Add a phone number or email.");

  const contactId = await findOrCreateContact({
    name: d.name,
    email: d.email,
    phone: d.phone,
    company: d.company,
    city: d.city,
    type: d.type,
    source: d.source,
  });
  await getDb().update(contacts).set({ status: d.status, updatedAt: new Date() }).where(eq(contacts.id, contactId));
  return { ok: true, id: contactId };
}

export async function deleteContactAction(contactId: string): Promise<ActionResult> {
  await requireRole("owner");
  if (!id.safeParse(contactId).success) return fail("Invalid contact.");
  await getDb().delete(contacts).where(eq(contacts.id, contactId));
  return { ok: true };
}
