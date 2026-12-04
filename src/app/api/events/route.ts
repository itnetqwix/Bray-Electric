import { NextResponse } from "next/server";
import { z } from "zod";
import { events, getDb, webVitals } from "@/db";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, isBot, isSameOrigin } from "@/lib/server/request";

export const runtime = "nodejs";

const EVENT_NAMES = [
  "page_view",
  "scroll_depth",
  "cta_click",
  "phone_call_click",
  "email_click",
  "service_interest",
  "service_area_check",
  "form_start",
  "form_step_complete",
  "form_validation_error",
  "estimate_submit",
  "social_click",
  "nav_click",
  "popup_shown",
  "popup_dismissed",
  "popup_submitted",
] as const;

const propValue = z.union([z.string().max(200), z.number(), z.boolean()]);

const eventSchema = z.object({
  id: z.string().min(4).max(64),
  name: z.enum(EVENT_NAMES),
  timestamp: z.number().int(),
  sessionId: z.string().min(4).max(80),
  path: z.string().max(300),
  device: z.enum(["desktop", "tablet", "mobile"]),
  source: z.string().max(80).default("direct"),
  medium: z.string().max(80).default("none"),
  campaign: z.string().max(100).optional(),
  properties: z.record(z.string().max(60), propValue.optional()).default({}),
});

const vitalSchema = z.object({
  id: z.string().min(4).max(80),
  name: z.enum(["LCP", "INP", "CLS", "FCP", "TTFB"]),
  value: z.number().finite(),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  path: z.string().max(300),
  timestamp: z.number().int(),
});

const bodySchema = z.object({
  events: z.array(eventSchema).max(60).default([]),
  vitals: z.array(vitalSchema).max(30).default([]),
});

function clampTs(ms: number): Date {
  const now = Date.now();
  return new Date(Math.min(Math.max(ms, now - 24 * 3600 * 1000), now + 60 * 1000));
}

export async function POST(req: Request) {
  if (!isSameOrigin(req) || isBot(req)) return new NextResponse(null, { status: 204 });
  if (!rateLimit(`events:${clientIp(req)}`, 90, 60 * 1000)) {
    return new NextResponse(null, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return new NextResponse(null, { status: 400 });

  const { events: evs, vitals } = parsed.data;
  const db = getDb();

  try {
    if (evs.length > 0) {
      await db
        .insert(events)
        .values(
          evs.map((e) => ({
            id: e.id,
            name: e.name,
            ts: clampTs(e.timestamp),
            sessionId: e.sessionId,
            path: e.path,
            device: e.device,
            source: e.source,
            medium: e.medium,
            campaign: e.campaign ?? null,
            properties: Object.fromEntries(
              Object.entries(e.properties).filter(([, v]) => v !== undefined)
            ) as Record<string, string | number | boolean>,
          }))
        )
        .onConflictDoNothing();
    }
    if (vitals.length > 0) {
      await db
        .insert(webVitals)
        .values(
          vitals.map((v) => ({
            id: v.id,
            name: v.name,
            value: v.value,
            rating: v.rating,
            path: v.path,
            ts: clampTs(v.timestamp),
          }))
        )
        .onConflictDoNothing();
    }
  } catch (err) {
    console.error("POST /api/events failed", err);
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}
