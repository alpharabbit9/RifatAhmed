import { getImageProps } from "next/image";
import type { ShowcaseProject } from "@/features/projects/types";

/** More tiles than this crowd the orbit. */
const MAX_COVERS = 6;

/**
 * Small versions of the project screenshots for the 3D orbit, through the image
 * optimiser, which also makes them same-origin so WebGL may read them.
 */
export function coverTextures(projects: ShowcaseProject[]): string[] {
  const sources = projects.flatMap(({ screenshot }) =>
    screenshot && !/\.svg(\?|$)/i.test(screenshot) ? [screenshot] : [],
  );
  return [...new Set(sources)]
    .slice(0, MAX_COVERS)
    .map((src) => getImageProps({ src, alt: "", width: 384, height: 240 }).props.src);
}
