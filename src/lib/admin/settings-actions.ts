"use server";

import bcrypt from "bcryptjs";
import { and, count, eq, ne } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { USER_ROLES, getDb, settings, users } from "@/db";
import { requireRole, requireUser } from "@/lib/auth/session";
import { SITE_SETTINGS_KEY, SITE_SETTINGS_TAG } from "@/lib/site-contact";
import type { ActionResult } from "./actions";

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const password = z.string().min(10, "Use at least 10 characters.").max(200);

async function upsertSetting(key: string, value: unknown) {
  await getDb()
    .insert(settings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}

/* ------------------------------ Account ------------------------------ */

export async function changeOwnPasswordAction(current: string, next: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = password.safeParse(next);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (!(await bcrypt.compare(current, user.passwordHash))) return fail("Current password is incorrect.");
  await getDb()
    .update(users)
    .set({ passwordHash: await bcrypt.hash(parsed.data, 12) })
    .where(eq(users.id, user.id));
  return { ok: true };
}

export async function updateOwnNameAction(name: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = z.string().trim().min(2).max(80).safeParse(name);
  if (!parsed.success) return fail("Enter your name.");
  await getDb().update(users).set({ name: parsed.data }).where(eq(users.id, user.id));
  return { ok: true };
}

/* ------------------------------- Team -------------------------------- */

const newUserSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(80),
  email: z.email("Enter a valid email.").transform((v) => v.toLowerCase()),
  role: z.enum(USER_ROLES),
  password,
});

export async function createUserAction(input: unknown): Promise<ActionResult> {
  await requireRole("owner");
  const parsed = newUserSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { password: pw, ...rest } = parsed.data;
  const existing = await getDb().select({ id: users.id }).from(users).where(eq(users.email, rest.email)).limit(1);
  if (existing.length) return fail("A user with that email already exists.");
  await getDb().insert(users).values({ ...rest, passwordHash: await bcrypt.hash(pw, 12) });
  return { ok: true };
}

async function ownerCountExcluding(userId: string): Promise<number> {
  const [{ n }] = await getDb()
    .select({ n: count() })
    .from(users)
    .where(and(eq(users.role, "owner"), eq(users.active, true), ne(users.id, userId)));
  return n;
}

export async function updateUserAction(
  userId: string,
  patch: { role?: string; active?: boolean }
): Promise<ActionResult> {
  const me = await requireRole("owner");
  const parsed = z
    .object({ userId: z.uuid(), role: z.enum(USER_ROLES).optional(), active: z.boolean().optional() })
    .safeParse({ userId, ...patch });
  if (!parsed.success) return fail("Invalid request.");
  const { role, active } = parsed.data;

  if (userId === me.id && (active === false || (role && role !== "owner"))) {
    if ((await ownerCountExcluding(me.id)) === 0) return fail("You are the only owner. Add another owner first.");
  }
  const values: Record<string, unknown> = {};
  if (role) values.role = role;
  if (active !== undefined) values.active = active;
  if (Object.keys(values).length === 0) return { ok: true };
  await getDb().update(users).set(values).where(eq(users.id, userId));
  return { ok: true };
}

export async function resetUserPasswordAction(userId: string, next: string): Promise<ActionResult> {
  await requireRole("owner");
  if (!z.uuid().safeParse(userId).success) return fail("Invalid user.");
  const parsed = password.safeParse(next);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  await getDb()
    .update(users)
    .set({ passwordHash: await bcrypt.hash(parsed.data, 12) })
    .where(eq(users.id, userId));
  return { ok: true };
}

/* --------------------------- Site + alerts --------------------------- */

const siteSchema = z.object({
  phoneDisplay: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || v.replace(/\D/g, "").length >= 10, "Enter a full phone number."),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email."),
  hours: z.string().trim().max(120),
  hoursShort: z.string().trim().max(60),
  serviceSummary: z.string().trim().max(160),
  announcement: z.string().trim().max(200),
});

export async function saveSiteSettingsAction(input: unknown): Promise<ActionResult> {
  await requireRole("owner");
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  await upsertSetting(SITE_SETTINGS_KEY, parsed.data);
  revalidateTag(SITE_SETTINGS_TAG);
  return { ok: true };
}

export async function saveNotificationSettingsAction(leadEmails: string): Promise<ActionResult> {
  await requireRole("owner");
  const list = leadEmails
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (list.length > 10) return fail("Add at most 10 addresses.");
  if (list.some((e) => !z.email().safeParse(e).success)) return fail("One of the email addresses is invalid.");
  await upsertSetting("notifications", { leadEmails: list.join(", ") });
  return { ok: true };
}
