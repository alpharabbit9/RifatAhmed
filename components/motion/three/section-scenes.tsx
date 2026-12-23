"use client";

/**
 * The scenes behind `<Section3D>`. Each is a small orbit system in the style
 * of the hero's, made from its own section's content:
 *
 *   stack     About     the technologies listed below it, one orbit per group
 *   covers    Projects  the project screenshots, circling the button to them
 *   years     Career    one orbit per year, with a body working its way outward
 *   services  Services  each service as a satellite taking signals from a core
 *   globe     Contact   the world, with links running out from Bangladesh
 *   name      Footer    the hero's orbits again, around the name
 */

import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { landPoints } from "@/components/motion/three/globe-land";
import {
  Body,
  BURGUNDY,
  Core,
  CREAM,
  Label,
  MotionProvider,
  Orbiter,
  pathPoint,
  Ring,
  ROSE,
  useMotion,
  type Motion,
  type Path,
  type Shape,
} from "@/components/motion/three/orbit-kit";

export type SectionSceneConfig =
  | { kind: "stack"; groups: string[][] }
  /** `core`: draw a centre, where the page has no button for them to circle. */
  | { kind: "covers"; images: string[]; core?: boolean }
  | { kind: "years"; years: string[]; worked: string[] }
  | { kind: "services"; titles: string[] }
  | { kind: "globe" }
  | { kind: "name" };

type Config<K extends SectionSceneConfig["kind"]> = Extract<
  SectionSceneConfig,
  { kind: K }
>;

const TAU = Math.PI * 2;

const useSize = () => useThree((state) => state.size);

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

/** Labels per orbit, innermost first: what fits without crowding. */
const STACK_COUNTS = [2, 3, 4];

function Stack({ groups }: Config<"stack">) {
  const { width, height } = useSize();
  const outer = Math.min(width * 0.38, height * 0.62);
  const small = width < 420;

  return (
    <>
      <Core size={outer * 0.12} />
      {groups.slice(0, 3).map((skills, ring) => {
        const a = outer * [0.45, 0.73, 1][ring];
        const path: Path = { a, b: a, tilt: 0.62, roll: -0.12 };
        const count = Math.min(STACK_COUNTS[ring] - (small && ring > 0 ? 1 : 0), skills.length);
        const speed = [0.2, -0.14, 0.1][ring];
        return (
          <React.Fragment key={ring}>
            <Ring {...path} opacity={0.5 - ring * 0.08} />
            {skills.slice(0, count).map((skill, index) => (
              <Orbiter
                key={skill}
                path={path}
                phase={(index / count) * TAU + ring * 0.9}
                speed={speed}
              >
                <Label text={skill} pill size={small ? 11 : 12.5} />
              </Orbiter>
            ))}
            <Orbiter
              path={path}
              phase={TAU / count / 2 + ring * 0.9}
              speed={speed}
            >
              <Body
                shape={(["octahedron", "icosahedron", "torus"] as const)[ring]}
                size={small ? 5 : 7}
                color={ring === 1 ? CREAM : BURGUNDY}
              />
            </Orbiter>
          </React.Fragment>
        );
      })}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

function Cover({ src, width }: { src: string; width: number }) {
  const [texture, setTexture] = React.useState<THREE.Texture | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  React.useEffect(() => {
    let current: THREE.Texture | null = null;
    let cancelled = false;
    new THREE.TextureLoader().load(src, (loaded) => {
      if (cancelled) return loaded.dispose();
      loaded.colorSpace = THREE.SRGBColorSpace;
      current = loaded;
      setTexture(loaded);
      invalidate();
    });
    return () => {
      cancelled = true;
      current?.dispose();
    };
  }, [src, invalidate]);

  if (!texture) return null;
  const image = texture.image as HTMLImageElement;
  const height = (width * image.height) / image.width;

  return (
    <group rotation={[-0.12, 0.24, 0]}>
      <mesh>
        <boxGeometry args={[width + 5, height + 5, 4]} />
        <meshStandardMaterial color="#3a1a21" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 2.6]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}

function Covers({ images, core = false }: Config<"covers">) {
  const { width, height } = useSize();
  const a = Math.min(width * 0.38, 430);
  const tile = Math.min(width * 0.19, 132);
  // Room above and below for the tiles at the top and bottom of the path.
  const path: Path = { a, b: a * 0.62, tilt: 0, roll: 0 };
  path.tilt = Math.asin(Math.min(0.9, (height * (width < 500 ? 0.27 : 0.18)) / path.b));
  const inner: Path = { ...path, a: a * 0.66, b: path.b * 0.62 };

  return (
    <>
      <Ring {...path} />
      <Ring {...inner} opacity={0.3} />
      {core && <Core size={a * 0.11} />}
      {images.map((src, index) => (
        <Orbiter
          key={src}
          path={path}
          phase={(index / images.length) * TAU}
          speed={0.14}
        >
          <Cover src={src} width={tile} />
        </Orbiter>
      ))}
      <Orbiter path={inner} phase={0.4} speed={-0.24}>
        <Body shape="icosahedron" size={8} />
      </Orbiter>
      <Orbiter path={inner} phase={3.3} speed={-0.24}>
        <Body shape="octahedron" size={6} color={CREAM} />
      </Orbiter>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Career                                                                     */
/* -------------------------------------------------------------------------- */

const TRAIL = 34;
/** Seconds for one trip from the core to the outermost year. */
const CLIMB = 13;

function Climber({ radii, tilt }: { radii: number[]; tilt: number }) {
  const body = React.useRef<THREE.Group>(null);
  const trail = React.useRef<THREE.InstancedMesh>(null);
  const motion = useMotion();
  const dummy = React.useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const { enter, time } = motion.current;
    const last = radii.length - 1;

    // Circles each year for a while, then moves out to the next one.
    const place = (at: number, target: THREE.Vector3) => {
      const step = THREE.MathUtils.clamp(at / CLIMB, 0, 1) * last;
      const from = Math.min(Math.floor(step), Math.max(0, last - 1));
      const shift = THREE.MathUtils.smoothstep(step - from, 0.45, 1);
      const radius = THREE.MathUtils.lerp(radii[from], radii[from + 1] ?? radii[from], shift);
      pathPoint({ a: radius, b: radius, tilt }, at * 0.95, target);
      return target;
    };

    const now = (time + CLIMB * 0.55) % (CLIMB + 2.5);
    const fade = Math.min(1, now * 1.5, (CLIMB + 2.5 - now) * 1.2) * enter;

    if (body.current) {
      place(now, body.current.position);
      body.current.scale.setScalar(Math.max(0.001, fade));
    }
    if (trail.current) {
      for (let i = 0; i < TRAIL; i += 1) {
        const at = now - 0.16 - i * 0.055;
        place(at, dummy.position);
        dummy.scale.setScalar(at < 0 ? 0.001 : Math.max(0.001, (1 - i / TRAIL) * fade));
        dummy.updateMatrix();
        trail.current.setMatrixAt(i, dummy.matrix);
      }
      trail.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={body}>
        <Body size={10} color={CREAM} />
      </group>
      <instancedMesh ref={trail} args={[undefined, undefined, TRAIL]} frustumCulled={false}>
        <sphereGeometry args={[2.4, 8, 6]} />
        <meshBasicMaterial color={ROSE} />
      </instancedMesh>
    </>
  );
}

function Years({ years, worked }: Config<"years">) {
  const { width, height } = useSize();
  const tilt = 0.85;
  const outer = Math.min(width * 0.42, (height * 0.34) / Math.sin(tilt));
  const radii = years.map(
    (_, index) => outer * (0.38 + (0.62 * index) / Math.max(1, years.length - 1)),
  );

  return (
    <>
      <Core size={outer * 0.12} />
      {years.map((year, index) => {
        const path: Path = { a: radii[index], b: radii[index], tilt };
        const active = worked.includes(year);
        // Fanned across the near side, so neighbouring years never touch.
        const fan = years.length > 1 ? index / (years.length - 1) : 0.5;
        const at = pathPoint(path, Math.PI * (0.86 - fan * 0.66), new THREE.Vector3());
        return (
          <React.Fragment key={year}>
            <Ring {...path} opacity={active ? 0.8 : 0.3} width={active ? 1.1 : 0.7} />
            <group position={at}>
              <Label text={year} pill size={10.5} />
            </group>
          </React.Fragment>
        );
      })}
      <Climber radii={radii} tilt={tilt} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Services                                                                   */
/* -------------------------------------------------------------------------- */

const SATELLITES: Shape[] = ["box", "icosahedron", "torus", "octahedron"];

/** Dots running from the core out to one satellite. */
function Signal({ path, phase, speed }: { path: Path; phase: number; speed: number }) {
  const dots = React.useRef<THREE.Group>(null);
  const motion = useMotion();

  useFrame(() => {
    const { enter, time } = motion.current;
    dots.current?.children.forEach((dot, index) => {
      const along = (time * 0.42 + index / 3 + phase) % 1;
      pathPoint(path, phase + time * speed, dot.position).multiplyScalar(
        (0.24 + along * 0.6) * enter,
      );
      dot.scale.setScalar(Math.max(0.001, Math.sin(along * Math.PI)));
    });
  });

  return (
    <group ref={dots}>
      {[0, 1, 2].map((dot) => (
        <mesh key={dot}>
          <sphereGeometry args={[2.6, 10, 8]} />
          <meshBasicMaterial color={CREAM} />
        </mesh>
      ))}
    </group>
  );
}

function Services({ titles }: Config<"services">) {
  const { width, height } = useSize();
  const a = Math.min(width * 0.36, height * 0.72);
  const path: Path = { a, b: a * 0.9, tilt: 0, roll: -0.08 };
  path.tilt = Math.asin(Math.min(0.9, (height * 0.24) / path.b));
  const speed = 0.12;

  return (
    // Raised, which leaves room for the label under the nearest satellite.
    <group position={[0, height * 0.05, 0]}>
      <Core size={Math.min(26, a * 0.15)} />
      <Ring {...path} />
      <Ring {...path} a={a * 0.5} b={path.b * 0.5} opacity={0.25} />
      {titles.map((title, index) => {
        const phase = (index / titles.length) * TAU + 0.5;
        return (
          <React.Fragment key={title}>
            <Signal path={path} phase={phase} speed={speed} />
            <Orbiter path={path} phase={phase} speed={speed}>
              <Body
                shape={SATELLITES[index % SATELLITES.length]}
                size={11}
                color={index % 2 ? CREAM : BURGUNDY}
              />
              <Label text={title} size={12} offsetY={-20} />
            </Orbiter>
          </React.Fragment>
        );
      })}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

/** Sylhet: the "Based in" line beside the globe. */
const HOME = { lat: 24.9, lon: 91.9 };
/** One per region, for "working worldwide"; not a list of clients. */
const REACH = [
  { lat: 51.5, lon: -0.1 },
  { lat: 25.2, lon: 55.3 },
  { lat: 1.35, lon: 103.8 },
  { lat: 35.7, lon: 139.7 },
  { lat: -33.9, lon: 151.2 },
  { lat: -1.3, lon: 36.8 },
];

function onGlobe({ lat, lon }: { lat: number; lon: number }, radius: number) {
  const phi = THREE.MathUtils.degToRad(lat);
  // Longitude is measured from home, so home faces the reader at rest.
  const theta = THREE.MathUtils.degToRad(lon - HOME.lon);
  return new THREE.Vector3(
    Math.cos(phi) * Math.sin(theta) * radius,
    Math.sin(phi) * radius,
    Math.cos(phi) * Math.cos(theta) * radius,
  );
}

function Globe() {
  const { width, height } = useSize();
  const radius = Math.min(width, height) * 0.33;
  const globe = React.useRef<THREE.Group>(null);
  const pulse = React.useRef<THREE.Mesh>(null);
  const messages = React.useRef<THREE.Group>(null);
  const motion = useMotion();
  const pixelRatio = useThree((state) => state.viewport.dpr);

  const land = React.useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints(
        landPoints().map((point) => onGlobe(point, radius)),
      ),
    [radius],
  );

  const links = React.useMemo(() => {
    const from = onGlobe(HOME, radius);
    return REACH.map((place) => {
      const to = onGlobe(place, radius);
      const lift = radius + from.distanceTo(to) * 0.32;
      const middle = from.clone().add(to).normalize().multiplyScalar(lift);
      const control = middle.multiplyScalar(2).sub(from.clone().add(to).multiplyScalar(0.5));
      const curve = new THREE.QuadraticBezierCurve3(from, control, to);
      return { curve, geometry: new THREE.TubeGeometry(curve, 40, 0.7, 5) };
    });
  }, [radius]);

  React.useEffect(
    () => () => {
      land.dispose();
      links.forEach(({ geometry }) => geometry.dispose());
    },
    [land, links],
  );

  useFrame(() => {
    const { enter, time } = motion.current;
    if (globe.current) {
      // Sways rather than spins, so home never leaves the near side.
      globe.current.rotation.set(0.32, 0.1 + Math.sin(time * 0.22) * 0.5 - (1 - enter) * 2, 0);
      globe.current.scale.setScalar(Math.max(0.001, enter));
    }
    if (pulse.current) {
      const beat = (time * 0.6) % 1;
      pulse.current.scale.setScalar(1 + beat * 2.2);
      (pulse.current.material as THREE.Material).opacity = (1 - beat) * 0.8;
    }
    messages.current?.children.forEach((dot, index) => {
      const along = (time * 0.24 + index / REACH.length) % 1;
      links[index].curve.getPoint(along, dot.position);
      dot.scale.setScalar(Math.max(0.001, Math.sin(along * Math.PI)));
    });
  });

  const home = onGlobe(HOME, radius + 1);
  const path: Path = { a: radius * 1.42, b: radius * 1.42, tilt: 0.3, roll: -0.35 };

  return (
    <>
      <group ref={globe}>
        {/* Solid, so land and links on the far side stay hidden. */}
        <mesh>
          <sphereGeometry args={[radius - 1.5, 48, 32]} />
          <meshStandardMaterial color="#2a0f16" roughness={0.9} />
        </mesh>
        <points geometry={land}>
          <pointsMaterial
            color="#e0899a"
            size={Math.max(1.6, radius * 0.022) * pixelRatio}
            sizeAttenuation={false}
          />
        </points>
        {links.map(({ geometry }, index) => (
          <mesh key={index} geometry={geometry}>
            <meshBasicMaterial color={ROSE} transparent opacity={0.75} />
          </mesh>
        ))}
        <group ref={messages}>
          {REACH.map((_, index) => (
            <mesh key={index}>
              <sphereGeometry args={[2.4, 10, 8]} />
              <meshBasicMaterial color={CREAM} />
            </mesh>
          ))}
        </group>
        <group position={home}>
          <mesh>
            <sphereGeometry args={[3.4, 16, 12]} />
            <meshBasicMaterial color={CREAM} />
          </mesh>
          <mesh ref={pulse} rotation={[-THREE.MathUtils.degToRad(HOME.lat), 0, 0]}>
            <ringGeometry args={[4.4, 5.6, 32]} />
            <meshBasicMaterial color={CREAM} transparent depthWrite={false} />
          </mesh>
        </group>
      </group>
      <Ring {...path} />
      <Orbiter path={path} phase={0.6} speed={0.32}>
        <Body size={radius * 0.075} />
      </Orbiter>
      <Orbiter path={path} phase={3.6} speed={0.32}>
        <Body shape="octahedron" size={radius * 0.05} color={CREAM} />
      </Orbiter>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Footer                                                                     */
/* -------------------------------------------------------------------------- */

function Name() {
  const { width, height } = useSize();
  const size = THREE.MathUtils.clamp(width * 0.012, 6, 15);
  // Kept shallow in a short band, where the camera sits close.
  const depth = Math.min(110, height * 0.5);
  const systems: (Path & { speed: number; bodies: [Shape, number, string, number][] })[] = [
    {
      a: Math.min(width * 0.43, 660),
      b: depth,
      tilt: Math.asin(Math.min(0.95, (height * 0.27) / depth)),
      roll: -0.02,
      speed: 0.16,
      bodies: [
        ["icosahedron", 1, BURGUNDY, 0.7],
        ["octahedron", 0.6, CREAM, 3.6],
      ],
    },
    {
      a: Math.min(width * 0.31, 480),
      b: depth * 0.72,
      tilt: Math.asin(Math.min(0.95, (height * 0.18) / (depth * 0.72))),
      roll: 0.05,
      speed: -0.21,
      bodies: [
        ["torus", 0.75, BURGUNDY, 2.4],
        ["icosahedron", 0.5, CREAM, 5.4],
      ],
    },
  ];

  return systems.map(({ speed, bodies, ...path }) => (
    <React.Fragment key={speed}>
      <Ring {...path} opacity={0.55} />
      {bodies.map(([shape, scale, color, phase]) => (
        <Orbiter key={phase} path={path} phase={phase} speed={speed}>
          <Body shape={shape} size={size * scale} color={color} />
        </Orbiter>
      ))}
    </React.Fragment>
  ));
}

/* -------------------------------------------------------------------------- */
/* Stage                                                                      */
/* -------------------------------------------------------------------------- */

function Model({ scene }: { scene: SectionSceneConfig }) {
  switch (scene.kind) {
    case "stack":
      return <Stack {...scene} />;
    case "covers":
      return <Covers {...scene} />;
    case "years":
      return <Years {...scene} />;
    case "services":
      return <Services {...scene} />;
    case "globe":
      return <Globe />;
    case "name":
      return <Name />;
  }
}

/**
 * Runs the shared clock. The system opens once it is properly on screen, leans
 * with the pointer, and travels faster while the page is being scrolled.
 */
function Stage({ still, children }: { still: boolean; children: React.ReactNode }) {
  const lean = React.useRef<THREE.Group>(null);
  const motion = React.useRef<Motion>({ enter: still ? 1 : 0, time: 0 });
  const pointer = React.useRef({ x: 0, y: 0 });
  const scroll = React.useRef<{ top: number | null; boost: number; opened: number }>({
    top: null,
    boost: 0,
    opened: 0,
  });
  const canvas = useThree((state) => state.gl.domElement);
  const pixelsPerUnit = useThree((state) => state.size.height / state.viewport.height);

  React.useEffect(() => {
    // The canvas ignores the pointer, so the page's own movement is used.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Subscribed before the children's, so they always read this frame's values.
  useFrame((_, delta) => {
    if (still || !lean.current) return;
    // A tab coming back from the background reports one huge delta.
    const step = Math.min(delta, 0.05);
    const { top, height } = canvas.getBoundingClientRect();
    const state = scroll.current;

    const travelled = state.top === null ? 0 : Math.abs(top - state.top);
    state.top = top;
    state.boost = THREE.MathUtils.damp(state.boost, Math.min(travelled / 12, 3), 5, step);
    motion.current.time += step * (1 + state.boost);

    if (state.opened > 0 || top + height * 0.35 < window.innerHeight) {
      state.opened = Math.min(1, state.opened + Math.min(delta, 0.2) / 1.5);
      motion.current.enter = 1 - Math.pow(1 - state.opened, 3);
    }

    const { rotation } = lean.current;
    rotation.y = THREE.MathUtils.damp(rotation.y, pointer.current.x * 0.12, 4, step);
    rotation.x = THREE.MathUtils.damp(rotation.x, pointer.current.y * 0.07, 4, step);
  }, -1);

  return (
    <MotionProvider value={motion}>
      <group ref={lean} scale={1 / pixelsPerUnit}>
        {children}
      </group>
    </MotionProvider>
  );
}

export default function SectionScene({
  scene,
  still,
}: {
  scene: SectionSceneConfig;
  /** Reduced motion: drawn once, with no loop. */
  still: boolean;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 10], fov: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      frameloop={still ? "demand" : "always"}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[-4, 5, 6]} intensity={3} />
      <directionalLight position={[5, -2, 3]} intensity={1.2} color={ROSE} />
      <Stage still={still}>
        <Model scene={scene} />
      </Stage>
    </Canvas>
  );
}
