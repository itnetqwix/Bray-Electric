import "server-only";

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim() || "local";
}

/** Rejects cross-site browser posts: Origin (when present) must match the Host. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pingdom|monitor|preview/i;
export function isBot(req: Request): boolean {
  return BOT_UA.test(req.headers.get("user-agent") ?? "");
}
