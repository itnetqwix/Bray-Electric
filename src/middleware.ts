import { NextResponse, type NextRequest } from "next/server";

/**
 * Host-based routing:
 *  - admin.<domain>  -> internally rewritten to /admin/* (own session cookie, noindex)
 *  - public domain   -> /admin is a 404; legacy /analytics redirects to the admin app
 */
function isAdminHost(hostHeader: string): boolean {
  const host = hostHeader.toLowerCase().split(":")[0];
  const configured = process.env.ADMIN_HOST?.toLowerCase();
  return host.startsWith("admin.") || (configured ? host === configured : false);
}

export function middleware(req: NextRequest) {
  const hostHeader = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const { pathname, search } = req.nextUrl;

  if (isAdminHost(hostHeader)) {
    // API routes and internals are served as-is (guarded in the handlers).
    if (pathname.startsWith("/api/")) {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }

    // Normalise /admin/* typed directly on the admin host.
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const clean = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(new URL(`${clean}${search}`, req.url));
    }

    const url = req.nextUrl.clone();
    url.pathname = `/admin${pathname === "/" ? "" : pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // Public host
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.rewrite(new URL("/__not_found__", req.url));
  }

  if (pathname === "/analytics") {
    const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.brayelectricfl.com";
    return NextResponse.redirect(new URL("/analytics", adminUrl), 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|fonts/|.*\\.[a-zA-Z0-9]+$).*)"],
};
