"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { withBasePath } from "@/lib/utils";
import { HERO_IMAGE } from "@/data/mughlai-data";

const GOLD = "#f2a922";
const COPPER = "#c87a3a";
const SAFFRON = "#e88d2a";

/** How far the tray's food side is turned toward the viewer (radians). */
const BASE_TILT = 1.05;

/** Live input written by DOM listeners and read every frame (no React re-renders). */
interface HeroInput {
  /** -1..1 look direction from the mouse, finger or phone tilt. */
  lookX: number;
  lookY: number;
  /** Extra spin added by a finger swipe, decays over time. */
  spinVelocity: number;
  dragging: boolean;
}

interface SceneProps {
  /** 0 → 1 as the hero scrolls out of view (written by GSAP ScrollTrigger). */
  progressRef: RefObject<number>;
  onReady: () => void;
  /** Phones and small tablets: closer camera, lighter effects. */
  compact: boolean;
  /** Called once the visitor first drags the platter. */
  onInteract?: () => void;
}

function Platter({
  progressRef,
  onReady,
  inputRef,
  compact,
}: Omit<SceneProps, "onInteract"> & { inputRef: RefObject<HeroInput> }) {
  const group = useRef<THREE.Group>(null);
  const plate = useRef<THREE.Group>(null);
  const intro = useRef(0);
  const texture = useTexture(withBasePath(HERO_IMAGE), (loaded) => {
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
    const input = inputRef.current;
    if (!g || !p || !input) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = progressRef.current ?? 0;

    // Entrance: the tray rises in and settles with a quick spin.
    intro.current = Math.min(1, intro.current + dt / 1.6);
    const e = 1 - Math.pow(1 - intro.current, 3);

    // Idle "breathing" sway so the 3D depth shows even with no input.
    const swayY = Math.sin(t * 0.55) * 0.2;
    const swayX = Math.sin(t * 0.8) * 0.05;

    const targetX = BASE_TILT + swayX - input.lookY * 0.16 - progress * 0.5 - (1 - e) * 0.6;
    const targetY = swayY + input.lookX * 0.32;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 4, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, -progress * 1.2 - (1 - e) * 0.8, 6, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, (0.7 + e * 0.3) * (1 - progress * 0.15), 6, dt));

    // Spin: slow by default, faster while scrolling, plus any finger swipe.
    if (!input.dragging) input.spinVelocity *= Math.exp(-2.4 * dt);
    p.rotation.y += dt * (0.14 + progress * 0.8 + (1 - e) * 3) + input.spinVelocity * dt;
  });

  const segments = compact ? 64 : 96;
  const materials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: COPPER, metalness: 0.85, roughness: 0.32 }),
      // A little self-light keeps the food photo bright and true to colour.
      new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.32,
        roughness: 0.5,
        metalness: 0.05,
      }),
      new THREE.MeshStandardMaterial({ color: "#2a0d0f", roughness: 0.8 }),
    ],
    [texture]
  );

  const rings = compact
    ? [
        { radius: 2.12, tilt: 0.14, speed: 0.25, color: GOLD, thickness: 0.02 },
        { radius: 2.26, tilt: -0.2, speed: -0.18, color: COPPER, thickness: 0.014 },
      ]
    : [
        { radius: 2.22, tilt: 0.14, speed: 0.25, color: GOLD, thickness: 0.018 },
        { radius: 2.4, tilt: -0.2, speed: -0.18, color: COPPER, thickness: 0.012 },
      ];

  return (
    <group ref={group} rotation={[BASE_TILT - 0.6, 0, 0]} scale={0.7}>
      <group ref={plate}>
        <mesh material={materials}>
          <cylinderGeometry args={[1.95, 1.85, 0.16, segments, 1]} />
        </mesh>
        {/* Gold rim */}
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.96, 0.055, 16, segments * 2]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />
        </mesh>
      </group>
      {rings.map((r, i) => (
        <OrbitRing key={i} {...r} />
      ))}
    </group>
  );
}

function OrbitRing({
  radius,
  tilt,
  speed,
  color,
  thickness,
}: {
  radius: number;
  tilt: number;
  speed: number;
  color: string;
  thickness: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2 + tilt, 0, 0]}>
      <torusGeometry args={[radius, thickness, 10, 180]} />
      <meshStandardMaterial color={color} metalness={1} roughness={0.3} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  );
}

/** Soft white puff, drawn once into a small canvas. */
function useSteamTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,244,228,1)");
      g.addColorStop(0.45, "rgba(255,244,228,0.35)");
      g.addColorStop(1, "rgba(255,244,228,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/** Wisps of steam rising off the hot platter. */
function Steam({ count }: { count: number }) {
  const tex = useSteamTexture();
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        offset: i / count,
        x: (i % 3) * 0.55 - 0.55,
        speed: 0.16 + (i % 4) * 0.03,
      })),
    [count]
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const sprite = refs.current[i];
      if (!sprite) return;
      const life = (t * s.speed + s.offset) % 1; // 0 → 1
      sprite.position.set(s.x + Math.sin(t * 0.9 + i) * 0.25 * life, 0.1 + life * 2.2, 0.9);
      sprite.scale.setScalar(0.7 + life * 1.5);
      (sprite.material as THREE.SpriteMaterial).opacity = Math.sin(Math.PI * life) * 0.2;
    });
  });
  return (
    <>
      {seeds.map((_, i) => (
        <sprite
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </>
  );
}

/** Floating "spices": star anise, cardamom and saffron gems drifting around the tray. */
function Spices({ compact }: { compact: boolean }) {
  const k = compact ? 0.92 : 1;
  const items = useMemo(
    () =>
      [
        { pos: [-1.95, 1.7, 0.6], kind: "star", color: COPPER, s: 0.19 },
        { pos: [1.95, 1.75, -0.3], kind: "pod", color: "#7d9b4a", s: 0.15 },
        { pos: [-2.0, -1.6, 0.7], kind: "gem", color: GOLD, s: 0.15 },
        { pos: [1.95, -1.5, 0.8], kind: "star", color: GOLD, s: 0.16 },
        { pos: [0.2, 2.1, -0.8], kind: "gem", color: SAFFRON, s: 0.12 },
      ] as const,
    []
  );
  return (
    <>
      {items.map((it, i) => (
        <Float key={i} speed={1.2 + i * 0.15} rotationIntensity={1.4} floatIntensity={1.2}>
          <mesh position={[it.pos[0] * k, it.pos[1] * k, it.pos[2]]} scale={it.s}>
            {it.kind === "star" && <octahedronGeometry args={[1, 0]} />}
            {it.kind === "pod" && <capsuleGeometry args={[0.45, 1.1, 6, 12]} />}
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

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export default function HeroScene({ progressRef, onReady, compact, onInteract }: SceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HeroInput>({ lookX: 0, lookY: 0, spinVelocity: 0, dragging: false });
  const [visible, setVisible] = useState(true);
  const interactRef = useRef(onInteract);

  useEffect(() => {
    interactRef.current = onInteract;
  }, [onInteract]);

  // Stop rendering frames while the hero is off-screen to save battery.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mouse look, finger drag-to-spin and (on Android) phone tilt.
  useEffect(() => {
    const el = wrapRef.current;
    const input = inputRef.current;
    if (!el || !input) return;
    let lastX = 0;
    let lastT = 0;
    let interacted = false;

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        const p = local(e);
        input.lookX = clamp(p.x);
        input.lookY = clamp(p.y);
        return;
      }
      if (!input.dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dtMs = Math.max(1, now - lastT);
      // Pixels per ms → radians per second, blended for a smooth flick.
      input.spinVelocity = input.spinVelocity * 0.5 + (dx / dtMs) * 9 * 0.5;
      input.lookX = clamp(local(e).x * 0.6);
      lastX = e.clientX;
      lastT = now;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      input.dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      if (!interacted) {
        interacted = true;
        interactRef.current?.();
      }
    };
    const onUp = () => {
      input.dragging = false;
      input.lookX = 0;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        input.lookX = 0;
        input.lookY = 0;
      }
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointerup", onUp, { passive: true });
    el.addEventListener("pointercancel", onUp, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });

    // Phone tilt: only where the browser gives it without a permission prompt (Android).
    const DOE = (window as Window & { DeviceOrientationEvent?: { requestPermission?: unknown } })
      .DeviceOrientationEvent;
    const canTilt = compact && !!DOE && typeof DOE.requestPermission !== "function";
    const onTilt = (e: DeviceOrientationEvent) => {
      if (input.dragging || e.gamma == null || e.beta == null) return;
      input.lookX = clamp(e.gamma / 30);
      input.lookY = clamp((e.beta - 45) / 30);
    };
    if (canTilt) window.addEventListener("deviceorientation", onTilt, { passive: true });

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      if (canTilt) window.removeEventListener("deviceorientation", onTilt);
    };
  }, [compact]);

  return (
    // pan-y: vertical swipes still scroll the page, sideways swipes spin the platter.
    <div ref={wrapRef} className="absolute inset-0 touch-pan-y">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={compact ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 0, compact ? 6.7 : 7], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: compact ? "default" : "high-performance" }}
        style={{ touchAction: "pan-y" }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#fff1d6" />
        <pointLight position={[-4, -2, 3]} intensity={18} color={GOLD} />
        <pointLight position={[4, 2, -2]} intensity={12} color="#ff6a3d" />
        <Suspense fallback={null}>
          <Platter progressRef={progressRef} onReady={onReady} inputRef={inputRef} compact={compact} />
          <Steam count={compact ? 5 : 7} />
        </Suspense>
        <Spices compact={compact} />
        <Sparkles
          count={compact ? 28 : 60}
          scale={compact ? [5, 5, 2] : [7, 6, 3]}
          size={compact ? 3 : 2.4}
          speed={0.35}
          color={GOLD}
          opacity={0.75}
        />
      </Canvas>
    </div>
  );
}
