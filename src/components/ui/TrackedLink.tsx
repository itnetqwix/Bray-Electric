"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { AnalyticsEventName } from "@/lib/analytics/schema";
import { trackEvent } from "@/lib/analytics/tracker";

interface TrackedLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  eventName: AnalyticsEventName;
  eventProps?: Record<string, string | number | boolean | undefined>;
  children: ReactNode;
  external?: boolean;
}

export function TrackedLink({
  href,
  eventName,
  eventProps,
  children,
  external,
  onClick,
  ...rest
}: TrackedLinkProps) {
  const isExternal =
    external ||
    href.startsWith("http") ||
    href.startsWith("tel:") ||
    href.startsWith("mailto:");

  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
    trackEvent(eventName, { href, ...eventProps });
    onClick?.(e);
  };

  if (isExternal) {
    return (
      <a
        href={href}
        onClick={handleClick}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
