"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { withBasePath } from "@/lib/utils";

const GOLD = "#f2a922";
const COPPER = "#c87a3a";
const MAROON = "#6b121b";

interface SceneProps {
  /** 0 → 1 as the hero scrolls out of view (written by GSAP ScrollTrigger). */
  progressRef: RefObject<number>;
  onReady: () => void;
}

/** The royal platter: the hero photograph on a tilted 3D tray with a gold rim. */
function Platter({ progressRef, onReady }: SceneProps) {
  const group = useRef<THREE.Group>(null);
  const plate = useRef<THREE.Group>(null);
  const texture = useTexture(withBasePath("/images/mughlai-hero.webp"), (loaded) => {
    for (const t of Array.isArray(loaded) ? loaded : [loaded]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  });

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((state, delta) => {
    const g = group.current;
    const p = plate.current;
    if (!g || !p) return;
    const progress = progressRef.current ?? 0;
    // Gentle pointer-follow tilt.
    const targetX = -0.55 + state.pointer.y * 0.18 + progress * 0.5;
    const targetY = state.pointer.x * 0.28;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 4, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, -progress * 1.4, 5, delta);
    const s = 1 - progress * 0.18;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 5, delta));
    // Slow continuous spin of the tray, faster as you scroll.
    p.rotation.y += delta * (0.12 + progress * 0.9);
  });

  const materials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: COPPER, metalness: 0.85, roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.55, metalness: 0.05 }),
      new THREE.MeshStandardMaterial({ color: "#2a0d0f", roughness: 0.8 }),
    ],
    [texture]
  );

  return (
    <group ref={group} rotation={[-0.55, 0, 0]}>
      <group ref={plate}>
        <mesh material={materials} castShadow receiveShadow>
          <cylinderGeometry args={[2.05, 1.95, 0.16, 96, 1]} />
        </mesh>
        {/* Gold rim */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.06, 0.055, 24, 160]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />
        </mesh>
      </group>
      {/* Orbiting decorative rings */}
      <OrbitRing radius={2.65} tilt={0.18} speed={0.25} color={GOLD} />
      <OrbitRing radius={2.95} tilt={-0.32} speed={-0.18} color={COPPER} thickness={0.012} />
    </group>
  );
}

function OrbitRing({
  radius,
  tilt,
  speed,
  color,
  thickness = 0.018,
}: {
  radius: number;
  tilt: number;
  speed: number;
  color: string;
  thickness?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2 + tilt, 0, 0]}>
      <torusGeometry args={[radius, thickness, 12, 200]} />
      <meshStandardMaterial
        color={color}
        metalness={1}
        roughness={0.3}
        emissive={color}
        emissiveIntensity={0.25}
      />
    </mesh>
  );
}

/** Floating "spices": star anise, cardamom and saffron-like gems drifting around the tray. */
function Spices() {
  const items = useMemo(
    () => [
      { pos: [-2.9, 1.4, 0.6], kind: "star", color: COPPER, s: 0.26 },
      { pos: [2.8, 1.7, -0.4], kind: "pod", color: "#7d9b4a", s: 0.2 },
      { pos: [-2.5, -1.6, 0.9], kind: "gem", color: MAROON, s: 0.22 },
      { pos: [2.6, -1.3, 1], kind: "star", color: GOLD, s: 0.2 },
      { pos: [0.4, 2.4, -1], kind: "gem", color: GOLD, s: 0.16 },
      { pos: [-0.9, -2.3, 1.2], kind: "pod", color: "#8aa654", s: 0.17 },
    ] as const,
    []
  );
  return (
    <>
      {items.map((it, i) => (
        <Float key={i} speed={1.2 + i * 0.15} rotationIntensity={1.4} floatIntensity={1.6}>
          <mesh position={it.pos as unknown as [number, number, number]} scale={it.s}>
            {it.kind === "star" && <octahedronGeometry args={[1, 0]} />}
            {it.kind === "pod" && <capsuleGeometry args={[0.45, 1.1, 8, 16]} />}
            {it.kind === "gem" && <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial
              color={it.color}
              metalness={it.kind === "pod" ? 0.1 : 0.7}
              roughness={it.kind === "pod" ? 0.6 : 0.25}
              flatShading
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function HeroScene({ progressRef, onReady }: SceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering frames while the hero is off-screen to save battery.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#fff1d6" />
        <pointLight position={[-4, -2, 3]} intensity={18} color={GOLD} />
        <pointLight position={[4, 2, -2]} intensity={12} color="#ff6a3d" />
        <Suspense fallback={null}>
          <Platter progressRef={progressRef} onReady={onReady} />
        </Suspense>
        <Spices />
        <Sparkles count={60} scale={[8, 6, 3]} size={2.4} speed={0.35} color={GOLD} opacity={0.75} />
      </Canvas>
    </div>
  );
}
