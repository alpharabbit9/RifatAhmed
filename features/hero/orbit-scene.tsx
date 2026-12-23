"use client";

/**
 * The hero's 3D layer: two orbits around the portrait, with small faceted
 * solids travelling along them. Loaded on demand by `hero-orbit.tsx`.
 *
 * The portrait itself stays a plain `next/image` underneath this transparent
 * canvas. What makes the orbits go *behind* it is an invisible copy of the
 * portrait at z = 0 that writes depth but no colour: anything further away is
 * hidden wherever the portrait is opaque, anything nearer passes in front.
 */

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";

/** The canvas is this much larger than the portrait box it is centred on. */
export const CANVAS_SCALE = 1.3;

const CAMERA_Z = 10;
const FOV = 30;
/** World units the portrait box spans at z = 0. */
const PORTRAIT_SIZE =
  (2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / CANVAS_SCALE;

/** Orbits circle the shoulders rather than the face, which stays clear. */
const ORBIT_Y = -0.42;

type Shape = "icosahedron" | "octahedron" | "torus";

interface OrbitConfig {
  radius: number;
  /** Tips the near side down, so it crosses the chest and never the face. */
  tilt: number;
  roll: number;
  /** Radians per second. */
  speed: number;
  bodies: { shape: Shape; size: number; color: string; phase: number }[];
}

const BURGUNDY = "#a3263b";
const CREAM = "#f8f1e7";

const ORBITS: OrbitConfig[] = [
  {
    radius: 1.7,
    tilt: 0.4,
    roll: -0.2,
    speed: 0.22,
    bodies: [
      { shape: "icosahedron", size: 0.17, color: BURGUNDY, phase: 0.5 },
      { shape: "octahedron", size: 0.09, color: CREAM, phase: 3.4 },
    ],
  },
  {
    radius: 1.42,
    tilt: 0.52,
    roll: 0.3,
    speed: -0.17,
    bodies: [
      { shape: "torus", size: 0.12, color: BURGUNDY, phase: 2.6 },
      { shape: "icosahedron", size: 0.07, color: CREAM, phase: 5.6 },
    ],
  },
];

function BodyGeometry({ shape, size }: { shape: Shape; size: number }) {
  if (shape === "torus") return <torusGeometry args={[size, size * 0.38, 12, 32]} />;
  if (shape === "octahedron") return <octahedronGeometry args={[size]} />;
  return <icosahedronGeometry args={[size]} />;
}

function Orbit({ radius, tilt, roll, speed, bodies }: OrbitConfig) {
  const spinner = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!spinner.current) return;
    // A tab coming back from the background reports one huge delta.
    const step = Math.min(delta, 0.05);
    spinner.current.rotation.y += speed * step;
    for (const body of spinner.current.children) {
      body.rotation.x += step * 0.5;
      body.rotation.z += step * 0.35;
    }
  });

  return (
    <group rotation={[tilt, 0, roll]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.006, 6, 160]} />
        <meshBasicMaterial color="#d0576a" transparent opacity={0.5} />
      </mesh>
      <group ref={spinner}>
        {bodies.map(({ shape, size, color, phase }) => (
          <mesh
            key={phase}
            position={[Math.cos(phase) * radius, 0, Math.sin(phase) * radius]}
          >
            <BodyGeometry shape={shape} size={size} />
            <meshStandardMaterial
              color={color}
              roughness={0.35}
              metalness={0.15}
              flatShading={shape !== "torus"}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PortraitOccluder({ texture }: { texture: THREE.Texture }) {
  const { width, height } = texture.image as HTMLImageElement;
  // The same fit as the portrait's `object-contain` in its square box.
  const scale = PORTRAIT_SIZE / Math.max(width, height);

  return (
    <mesh renderOrder={-1}>
      <planeGeometry args={[width * scale, height * scale]} />
      <meshBasicMaterial map={texture} alphaTest={0.5} colorWrite={false} />
    </mesh>
  );
}

function Scene({
  texture,
  pointerX,
  pointerY,
}: {
  texture: THREE.Texture;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
}) {
  const orbits = React.useRef<THREE.Group>(null);

  // The values are already sprung by `usePointerParallax`.
  useFrame(() => {
    if (!orbits.current) return;
    orbits.current.rotation.y = (pointerX?.get() ?? 0) * 0.18;
    orbits.current.rotation.x = (pointerY?.get() ?? 0) * 0.1;
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[-4, 5, 6]} intensity={3} />
      <directionalLight position={[5, -2, 3]} intensity={1.2} color="#d0576a" />
      <PortraitOccluder texture={texture} />
      <group ref={orbits} position={[0, ORBIT_Y, 0]}>
        {ORBITS.map((orbit) => (
          <Orbit key={orbit.radius} {...orbit} />
        ))}
      </group>
    </>
  );
}

export default function OrbitScene({
  portraitSrc,
  active,
  still,
  pointerX,
  pointerY,
}: {
  /** Same-origin URL, so WebGL may read it. */
  portraitSrc: string;
  /** False while off screen: nothing is drawn. */
  active: boolean;
  /** Reduced motion: one frame, no loop. */
  still: boolean;
  pointerX?: MotionValue<number>;
  pointerY?: MotionValue<number>;
}) {
  const [texture, setTexture] = React.useState<THREE.Texture | null>(null);

  React.useEffect(() => {
    let current: THREE.Texture | null = null;
    let cancelled = false;

    // No portrait, no scene: without the occluder the orbits would be drawn
    // straight across the face.
    new THREE.TextureLoader().load(portraitSrc, (loaded) => {
      if (cancelled) return loaded.dispose();
      current = loaded;
      setTexture(loaded);
    });

    return () => {
      cancelled = true;
      current?.dispose();
    };
  }, [portraitSrc]);

  if (!texture) return null;

  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      frameloop={still ? "demand" : active ? "always" : "never"}
      style={{ pointerEvents: "none" }}
    >
      <Scene texture={texture} pointerX={pointerX} pointerY={pointerY} />
    </Canvas>
  );
}
