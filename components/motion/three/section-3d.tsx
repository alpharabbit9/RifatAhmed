"use client";

/**
 * Gives a section its 3D scene — see `section-scenes.tsx`. The scene fills this
 * box, so `className` must give it a size: a cell of the section's own grid, or
 * an absolute layer around something the scene orbits.
 *
 * Purely decorative and kept cheap: three.js loads after the page, and each
 * scene exists only while its section is on or near the screen, so a long page
 * holds one or two WebGL contexts rather than seven.
 */

import * as React from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SilentBoundary } from "@/components/motion/three/silent-boundary";
import type { SectionSceneConfig } from "@/components/motion/three/section-scenes";

const SectionScene = dynamic(
  () => import("@/components/motion/three/section-scenes"),
  { ssr: false },
);

export function Section3D({
  scene,
  className,
}: {
  scene: SectionSceneConfig;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // The wait skips sections the reader is only flying past.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        timer = setTimeout(() => setMounted(entry.isIntersecting), 160);
      },
      { rootMargin: "20% 0px" },
    );

    observer.observe(node);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-section-3d={scene.kind}
      className={cn("pointer-events-none", className)}
    >
      {mounted && (
        <SilentBoundary>
          <motion.div
            className="h-full w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <SectionScene scene={scene} still={still} />
          </motion.div>
        </SilentBoundary>
      )}
    </div>
  );
}
