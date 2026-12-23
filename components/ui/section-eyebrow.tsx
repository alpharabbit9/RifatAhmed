import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The short rule and tracked label that opens a section.
 *
 * One component rather than a copy per feature. It carries no chapter number
 * on purpose: sections hide themselves when the CMS has nothing for them, so a
 * hardcoded "04" was liable to skip or lie, and it said nothing to a reader.
 */
export function SectionEyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("flex items-center gap-4", className)}>
      <span aria-hidden className="h-px w-10 bg-accent-text" />
      <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.16em] text-foreground-subtle">
        {children}
      </span>
    </p>
  );
}
