"use client";

/**
 * Mounts the hero's 3D orbits (`orbit-scene.tsx`) over a portrait box.
 *
 * Three.js is a large download, so it is split into its own chunk and only
 * requested once the browser is idle and this box is on screen. The hero
 * renders both a phone and a desktop portrait and hides one with CSS; a hidden
 * box never intersects, so only the visible one ever creates a WebGL context.
 *
 * The scene is decoration. If WebGL is missing or fails, the boundary renders
 * nothing and the hero is simply the flat version of itself.
 */

import * as React from "react";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import { SilentBoundary } from "@/components/motion/three/silent-boundary";
import { isVectorImage } from "@/features/hero/constants";

const OrbitScene = dynamic(() => import("@/features/hero/orbit-scene"), {
  ssr: false,
});

/** Through the image optimiser, which also makes the URL same-origin. */
function textureUrl(src: string): string {
  if (isVectorImage(src)) return src;
  return getImageProps({ src, alt: "", width: 384, height: 384 }).props.src;
}

export function HeroOrbit({
  portraitUrl,
  pointerX,
  pointerY,
}: {
  portraitUrl: string;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const [visible, setVisible] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!visible || mounted) return;

    // Safari has no `requestIdleCallback`.
    if (typeof window.requestIdleCallback !== "function") {
      const timer = setTimeout(() => setMounted(true), 600);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(() => setMounted(true), {
      timeout: 2000,
    });
    return () => window.cancelIdleCallback(idle);
  }, [visible, mounted]);

  return (
    // 130% of the portrait box — `CANVAS_SCALE` in the scene.
    <div
      ref={ref}
      aria-hidden
      data-hero-orbit
      className="pointer-events-none absolute -inset-[15%]"
    >
      {mounted && (
        <SilentBoundary>
          <motion.div
            className="h-full w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
          >
            <OrbitScene
              portraitSrc={textureUrl(portraitUrl)}
              active={visible}
              still={still}
              pointerX={pointerX}
              pointerY={pointerY}
            />
          </motion.div>
        </SilentBoundary>
      )}
    </div>
  );
}
