import "server-only";
import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import { getDb, users, type User } from "@/db";

// Lazily-built dummy hash so unknown emails cost the same as wrong passwords.
let dummyHash: string | null = null;
function getDummyHash(): string {
  dummyHash ??= bcrypt.hashSync("bray-dummy-password", 12);
  return dummyHash;
}

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) return false;
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
}

/** Creates the first owner from env vars when the users table is empty. */
async function seedOwnerIfNeeded(email: string, password: string): Promise<User | null> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!adminEmail || !adminHash || email !== adminEmail) return null;

  const db = getDb();
  const [{ total }] = await db.select({ total: count() }).from(users);
  if (total > 0) return null;
  if (!(await bcrypt.compare(password, adminHash))) return null;

  const [created] = await db
    .insert(users)
    .values({
      email: adminEmail,
      name: process.env.ADMIN_NAME?.trim() || "Owner",
      role: "owner",
      passwordHash: adminHash,
    })
    .onConflictDoNothing()
    .returning();
  return created ?? null;
}

export async function verifyCredentials(
  rawEmail: string,
  password: string,
  rateKey: string
): Promise<User | null> {
  const email = rawEmail.trim().toLowerCase();
  if (isRateLimited(rateKey)) return null;

  const db = getDb();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    const seeded = await seedOwnerIfNeeded(email, password);
    if (seeded) {
      await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, seeded.id));
      return seeded;
    }
    await bcrypt.compare(password, getDummyHash());
    recordFailure(rateKey);
    return null;
  }

  const ok = user.active && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) {
    recordFailure(rateKey);
    return null;
  }
  attempts.delete(rateKey);
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  return user;
}
