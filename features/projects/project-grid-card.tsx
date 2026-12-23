"use client";

/**
 * One project as a grid tile: picture (or playing demo), tag, title, a short
 * description and "Open project". Used by the home page's Selected Work and,
 * with its extra details, by the `/projects` archive.
 *
 * The whole card opens the case study, through one link stretched over it from
 * the title. The video's pause button sits above that link.
 *
 * Pictures are `object-contain` in a fixed 16:10 frame, so a screenshot is
 * never cropped and every tile in a row lines up.
 */

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/components/motion/scroll-reveal";
import { ProjectThumbnail } from "@/features/projects/project-thumbnail";
import type { ShowcaseProject } from "@/features/projects/types";

/** Beyond this the chip row wraps to a third line and the tiles go ragged. */
const MAX_TECH_CHIPS = 5;

export interface ProjectGridCardProps {
  project: ShowcaseProject;
  /** Picture, tag, title, two lines and the link: the home page's version. */
  compact?: boolean;
  /** Matches the heading above the grid: h3 under a section, h2 under a page. */
  headingAs?: "h2" | "h3";
  /** Staggers a row of tiles; passed straight to the entrance transition. */
  delay?: number;
  className?: string;
}

export function ProjectGridCard({
  project,
  compact = false,
  headingAs: Heading = "h2",
  delay = 0,
  className,
}: ProjectGridCardProps) {
  const reduce = useReducedMotion() ?? false;

  const chips = compact ? [] : project.technologies.slice(0, MAX_TECH_CHIPS);
  const overflow = project.technologies.length - chips.length;

  return (
    <motion.article
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 26 }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: EASE_EDITORIAL, delay }}
      className={cn("h-full", className)}
    >
      <div
        className={cn(
          "group/card relative flex h-full flex-col overflow-hidden rounded-[18px]",
          "border border-[rgba(248,241,231,0.14)] bg-surface",
          "transition-[border-color,transform] duration-500",
          "hover:border-[rgba(248,241,231,0.34)]",
          reduce ? "" : "hover:-translate-y-1",
        )}
      >
        <ProjectThumbnail
          src={project.screenshot}
          alt={project.screenshotAlt ?? project.title}
          video={project.previewVideo}
          title={project.title}
        />

        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex h-7 items-center rounded-[8px] bg-primary px-3 font-sans text-[12px] font-semibold text-primary-foreground">
              {project.category}
            </span>
            {project.year && (
              <span className="font-sans text-[12.5px] text-foreground-subtle">
                {project.year}
              </span>
            )}
          </div>

          <Heading className="mt-4 text-balance font-display text-[clamp(1.5rem,2vw,1.9rem)] uppercase leading-none tracking-[0.008em] text-foreground">
            <Link
              href={project.projectUrl}
              className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-[18px] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent-text"
            >
              {project.title}
            </Link>
          </Heading>

          {project.description && (
            <p
              className={cn(
                "mt-3 line-clamp-2 font-sans text-[14.5px] leading-[1.6] text-foreground-muted",
                !compact && "sm:line-clamp-3",
              )}
            >
              {project.description}
            </p>
          )}

          {/* Pushed to the bottom, so the links line up across a row. */}
          <div className="mt-auto pt-5">
            {chips.length > 0 && (
              // Left to the case study on a phone, where the row wraps and
              // makes every tile taller.
              <ul className="mb-5 hidden flex-wrap gap-1.5 sm:flex">
                {chips.map((label) => (
                  <li
                    key={label}
                    className="rounded-full border border-[rgba(248,241,231,0.16)] px-2.5 py-1 font-sans text-[11px] font-medium text-foreground-muted"
                  >
                    {label}
                  </li>
                ))}
                {overflow > 0 && (
                  <li className="px-1.5 py-1 font-sans text-[11px] font-medium text-foreground-subtle">
                    +{overflow}
                  </li>
                )}
              </ul>
            )}

            <div
              aria-hidden
              className="flex items-center justify-between border-t border-[rgba(248,241,231,0.10)] pt-4"
            >
              <span className="font-sans text-[14px] font-semibold text-foreground">
                Open project
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(248,241,231,0.22)] text-foreground transition-colors duration-300 group-hover/card:border-primary group-hover/card:bg-primary">
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5"
                  strokeWidth={2.2}
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
