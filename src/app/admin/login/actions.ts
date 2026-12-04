"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { verifyCredentials, isRateLimited } from "@/lib/auth/login";
import { createSession, destroySession } from "@/lib/auth/session";

const schema = z.object({
  email: z.string().trim().min(3).max(200),
  password: z.string().min(1).max(200),
});

export interface LoginState {
  error?: string;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter your email and password." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const rateKey = `${ip}:${parsed.data.email.toLowerCase()}`;
  if (isRateLimited(rateKey)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const user = await verifyCredentials(parsed.data.email, parsed.data.password, rateKey);
  if (!user) return { error: "Incorrect email or password." };

  await createSession(user);
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
