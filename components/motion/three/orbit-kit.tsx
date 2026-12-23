"use client";

/**
 * The parts every section scene is made of, so they all read as the hero's
 * orbits continued down the page: thin rose rings, small faceted bodies in
 * burgundy and cream, and one slow direction of travel.
 *
 * One world unit is one CSS pixel at z = 0. Scenes size themselves from
 * `useThree(size)`, and labels keep a readable size on any screen.
 */

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export const BURGUNDY = "#a3263b";
export const ROSE = "#d0576a";
export const CREAM = "#f8f1e7";

/** Shared by everything in a scene; written by `<Stage>` once per frame. */
export interface Motion {
  /** 0 → 1 as the system opens out from its centre. */
  enter: number;
  /** Seconds of travel; runs faster while the page is scrolling. */
  time: number;
}

const MotionContext = React.createContext<React.RefObject<Motion> | null>(null);
export const MotionProvider = MotionContext.Provider;

export function useMotion(): React.RefObject<Motion> {
  const motion = React.useContext(MotionContext);
  if (!motion) throw new Error("useMotion must be used inside <Stage>");
  return motion;
}

/* -------------------------------------------------------------------------- */
/* Orbits                                                                     */
/* -------------------------------------------------------------------------- */

export interface Path {
  /** Half-width and half-depth of the ellipse. */
  a: number;
  b: number;
  /** Tips the near side down. */
  tilt: number;
  roll?: number;
}

export function pathPoint(
  { a, b, tilt, roll = 0 }: Path,
  angle: number,
  target: THREE.Vector3,
): THREE.Vector3 {
  const depth = Math.sin(angle) * b;
  const x = Math.cos(angle) * a;
  const y = -Math.sin(tilt) * depth;
  return target.set(
    x * Math.cos(roll) - y * Math.sin(roll),
    x * Math.sin(roll) + y * Math.cos(roll),
    Math.cos(tilt) * depth,
  );
}

export function Ring({
  opacity = 0.5,
  width = 0.8,
  color = ROSE,
  ...path
}: Path & { opacity?: number; width?: number; color?: string }) {
  const ref = React.useRef<THREE.Mesh>(null);
  const motion = useMotion();
  const { a, b, tilt, roll } = path;

  const geometry = React.useMemo(() => {
    const points = Array.from({ length: 96 }, (_, i) =>
      pathPoint({ a, b, tilt, roll }, (i / 96) * Math.PI * 2, new THREE.Vector3()),
    );
    const curve = new THREE.CatmullRomCurve3(points, true);
    return new THREE.TubeGeometry(curve, 160, width, 5, true);
  }, [a, b, tilt, roll, width]);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    ref.current?.scale.setScalar(Math.max(0.001, motion.current.enter));
  });

  return (
    // Drawn first and without depth, so a label sitting on the line covers it.
    <mesh ref={ref} geometry={geometry} renderOrder={-1}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

/** Carries its children along a path. They stay upright, facing the reader. */
export function Orbiter({
  path,
  phase,
  speed,
  children,
}: {
  path: Path;
  phase: number;
  /** Radians per second. */
  speed: number;
  children: React.ReactNode;
}) {
  const ref = React.useRef<THREE.Group>(null);
  const motion = useMotion();

  useFrame(() => {
    if (!ref.current) return;
    const { enter, time } = motion.current;
    // Unwinds into place as the system opens.
    const angle = phase + time * speed - (1 - enter) * 1.6;
    pathPoint(path, angle, ref.current.position).multiplyScalar(enter);
    ref.current.scale.setScalar(Math.max(0.001, enter));

    // The far side falls back, which is most of what sells the depth.
    const near = (Math.sin(angle) + 1) / 2;
    ref.current.traverse((node) => {
      const material = (node as THREE.Mesh).material as THREE.Material | undefined;
      if (material?.userData.fades) material.opacity = 0.6 + near * 0.4;
    });
  });

  return <group ref={ref}>{children}</group>;
}

/* -------------------------------------------------------------------------- */
/* Bodies                                                                     */
/* -------------------------------------------------------------------------- */

export type Shape = "icosahedron" | "octahedron" | "torus" | "box";

export function Body({
  shape = "icosahedron",
  size,
  color = BURGUNDY,
}: {
  shape?: Shape;
  size: number;
  color?: string;
}) {
  const ref = React.useRef<THREE.Mesh>(null);
  const motion = useMotion();

  useFrame(() => {
    ref.current?.rotation.set(
      motion.current.time * 0.5 + 0.4,
      motion.current.time * 0.3,
      motion.current.time * 0.35,
    );
  });

  return (
    <mesh ref={ref}>
      {shape === "torus" && <torusGeometry args={[size, size * 0.38, 12, 32]} />}
      {shape === "octahedron" && <octahedronGeometry args={[size]} />}
      {shape === "icosahedron" && <icosahedronGeometry args={[size]} />}
      {shape === "box" && <boxGeometry args={[size * 1.4, size * 1.4, size * 1.4]} />}
      <meshStandardMaterial
        color={color}
        roughness={0.35}
        metalness={0.15}
        flatShading={shape !== "torus"}
      />
    </mesh>
  );
}

/** What everything circles when the page itself has nothing at the centre. */
export function Core({ size }: { size: number }) {
  const shell = React.useRef<THREE.Mesh>(null);
  const motion = useMotion();

  useFrame(() => {
    if (!shell.current) return;
    const { enter, time } = motion.current;
    shell.current.rotation.set(time * 0.12, -time * 0.2, 0);
    shell.current.scale.setScalar(
      Math.max(0.001, enter * (1 + Math.sin(time * 1.4) * 0.04)),
    );
  });

  return (
    <>
      <Body size={size} />
      <mesh ref={shell}>
        <icosahedronGeometry args={[size * 1.45, 1]} />
        <meshBasicMaterial color={ROSE} wireframe transparent opacity={0.28} />
      </mesh>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Labels                                                                     */
/* -------------------------------------------------------------------------- */

const LABEL_RESOLUTION = 3;

/** At most two lines, broken where they come out most even. */
function balance(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (text.length <= 13 || words.length < 2) return [text];
  let best = [text];
  let widest = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const width = Math.max(lines[0].length, lines[1].length);
    if (width < widest) [best, widest] = [lines, width];
  }
  return best;
}

function drawLabel(text: string, fontSize: number, pill: boolean) {
  const lines = pill ? [text] : balance(text);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;

  const font = `600 ${fontSize}px ${getComputedStyle(document.body).fontFamily}`;
  context.font = font;
  const padX = pill ? 12 : 3;
  const lineHeight = Math.round(fontSize * 1.25);
  const width =
    Math.ceil(Math.max(...lines.map((line) => context.measureText(line).width))) +
    padX * 2;
  const height = lineHeight * lines.length + (pill ? 13 : 4);

  canvas.width = width * LABEL_RESOLUTION;
  canvas.height = height * LABEL_RESOLUTION;
  context.scale(LABEL_RESOLUTION, LABEL_RESOLUTION);

  if (pill) {
    context.beginPath();
    context.roundRect(0.75, 0.75, width - 1.5, height - 1.5, height / 2);
    context.fillStyle = "#1a1012";
    context.fill();
    context.strokeStyle = "rgba(208, 87, 106, 0.6)";
    context.lineWidth = 1;
    context.stroke();
  }

  context.font = font;
  context.fillStyle = CREAM;
  context.textAlign = "center";
  context.textBaseline = "middle";
  lines.forEach((line, index) => {
    const top = height / 2 + (index - (lines.length - 1) / 2) * lineHeight;
    context.fillText(line, width / 2, top + 0.5);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, width, height };
}

export function Label({
  text,
  size = 12,
  pill = false,
  offsetY = 0,
}: {
  text: string;
  size?: number;
  pill?: boolean;
  /** Distance from the body to the label's nearest edge. */
  offsetY?: number;
}) {
  const [drawn, setDrawn] = React.useState<ReturnType<typeof drawLabel>>(null);
  const invalidate = useThree((state) => state.invalidate);

  React.useEffect(() => {
    let current: ReturnType<typeof drawLabel> = null;
    let cancelled = false;
    // Before the page's font is ready the canvas would fall back to another.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      current = drawLabel(text, size, pill);
      setDrawn(current);
      invalidate();
    });
    return () => {
      cancelled = true;
      current?.texture.dispose();
    };
  }, [text, size, pill, invalidate]);

  if (!drawn) return null;

  const y = offsetY === 0 ? 0 : offsetY + (Math.sign(offsetY) * drawn.height) / 2;
  return (
    <sprite position={[0, y, 0]} scale={[drawn.width, drawn.height, 1]} renderOrder={1}>
      <spriteMaterial
        map={drawn.texture}
        transparent
        depthWrite={false}
        userData={{ fades: true }}
      />
    </sprite>
  );
}
