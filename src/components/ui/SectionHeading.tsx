import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: string;
  description?: string;
  align?: "left" | "center";
  tone?: "green" | "dark" | "white";
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = "left",
  tone = "green",
  as: Tag = "h2",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";

  const headingColor =
    tone === "white"
      ? "text-white"
      : tone === "dark"
        ? "text-[#231F20]"
        : "text-[#196C2B]";

  const eyebrowColor =
    tone === "white"
      ? "text-white/90"
      : tone === "green"
        ? "text-[#E86439]"
        : "text-[#196C2B]";

  const descColor =
    tone === "white" ? "text-white/90" : "text-[#333333]";

  return (
    <div
      className={cn(
        "space-y-3.5",
        isCenter ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-left",
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            "eyebrow inline-flex items-center gap-2",
            eyebrowColor,
            isCenter && "justify-center"
          )}
        >
          <span
            className={cn(
              "inline-block h-2 w-2 rounded-full",
              tone === "white" ? "bg-[#61CE70]" : "bg-[#E86439]"
            )}
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
        </div>
      )}

      <Tag
        className={cn(
          Tag === "h1" ? "h-page" : "h-section",
          headingColor
        )}
      >
        {heading}
      </Tag>

      {description && (
        <p
          className={cn(
            "lead",
            descColor
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
