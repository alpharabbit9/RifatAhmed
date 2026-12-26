/**
 * Selected Work on the home page: a grid of project cards, three per row on
 * desktop, two on tablets and one on phones, with a link to the full archive.
 */

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionEyebrow } from "@/components/ui/section-eyebrow";
import { RollingText } from "@/components/motion/rolling-text";
import { Reveal } from "@/components/motion/scroll-reveal";
import { Section3D } from "@/components/motion/three/section-3d";
import { coverTextures } from "@/features/projects/cover-textures";
import { ProjectGridCard } from "@/features/projects/project-grid-card";
import type { ShowcaseProject } from "@/features/projects/types";

/** Editorial container per Design_System.md §8. */
const CONTAINER =
  "mx-auto w-full max-w-[1440px] px-[max(20px,5vw)] xl:px-[60px]";

export function ProjectsSectionContent({
  projects,
  eyebrow = "Projects",
  heading = "Selected Work",
  standfirst = "A few builds worth walking through — what they do, what they are made of, and what I owned in each.",
  showAllHref,
}: {
  projects: ShowcaseProject[];
  eyebrow?: string;
  heading?: string;
  standfirst?: string;
  /** Renders the "See all projects" link when the full grid route exists. */
  showAllHref?: string;
}) {
  // Nothing published yet — render nothing rather than an empty chapter.
  if (projects.length === 0) return null;

  return (
    <section
      id="projects"
      className="relative overflow-x-clip py-[clamp(80px,10vw,150px)]"
    >
      <div className={cn(CONTAINER, "relative")}>
        <Reveal amount={0.6} distance={16}>
          <SectionEyebrow>{eyebrow}</SectionEyebrow>
        </Reveal>

        <div className="relative mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <RollingText
            as="h2"
            text={heading}
            className={cn(
              "font-display uppercase text-foreground",
              "text-[clamp(2.6rem,6vw,4.2rem)] leading-[0.98] tracking-[0.008em]",
            )}
          />

          <Reveal delay={0.1} distance={14}>
            <p className="max-w-[46ch] font-sans text-[clamp(0.98rem,1.2vw,1.08rem)] leading-[1.7] text-foreground-muted">
              {standfirst}
            </p>
          </Reveal>
        </div>

        <ul className="relative mt-[clamp(36px,5vw,72px)] grid list-none grid-cols-1 gap-[clamp(18px,1.8vw,26px)] sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, position) => (
            <li key={project.projectUrl} className="flex min-w-0">
              <ProjectGridCard
                project={project}
                compact
                headingAs="h3"
                position={position}
                delay={(position % 3) * 0.08}
                className="w-full"
              />
            </li>
          ))}
        </ul>

        {showAllHref && (
          <div className="relative mt-6 flex h-[290px] items-center justify-center sm:h-[360px] lg:h-[380px]">
            {/* Every project circling the button that opens them all. The button
                sits above the canvas, so nothing ever covers it. */}
            <Section3D
              scene={{ kind: "covers", images: coverTextures(projects) }}
              className="absolute inset-0"
            />
            <Reveal amount={0.6} distance={14} className="relative z-10">
              <Link
                href={showAllHref}
                className={cn(
                  "group ring-brand inline-flex h-12 items-center gap-2.5 rounded-full px-7",
                  "border border-[rgba(248,241,231,0.28)] bg-background font-sans text-[15px] font-semibold text-foreground",
                  "transition-colors duration-300 hover:border-primary hover:bg-primary",
                )}
              >
                See all projects
                <ArrowUpRight
                  aria-hidden
                  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                />
              </Link>
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
