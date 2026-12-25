"use client";

// SCENE B — Product studio. A placeholder product (smart speaker) built from separable
// parts so explode / assemble / unbox motions are physically meaningful.

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PreviewClock } from "@/lib/clock";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inv = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(clamp(x) - 1, 3) + c1 * Math.pow(clamp(x) - 1, 2);
};
const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

type PartId = "base" | "body" | "logo" | "ring" | "cap" | "button";
const PART_ORDER: PartId[] = ["base", "body", "logo", "ring", "cap", "button"];
const HOME: Record<PartId, [number, number, number]> = {
  base: [0, 0.125, 0], body: [0, 1.35, 0], logo: [0, 1.45, 1.0], ring: [0, 2.48, 0], cap: [0, 2.6, 0], button: [0, 2.72, 0],
};
const EXPLODE: Record<PartId, [number, number, number]> = {
  base: [0, -0.5, 0], body: [0, 0, 0], logo: [0, 0, 1.5], ring: [0, 1.1, 0], cap: [0, 1.8, 0], button: [0, 2.6, 0],
};

function useBlobTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

export function StudioScene({ slug, clock }: { slug: string; clock: PreviewClock }) {
  const { camera } = useThree();
  const product = useRef<THREE.Group>(null);
  const parts = useRef<Partial<Record<PartId, THREE.Mesh | null>>>({});
  const shadow = useRef<THREE.Mesh>(null);
  const key = useRef<THREE.SpotLight>(null);
  const fill = useRef<THREE.AmbientLight>(null);
  const turntable = useRef<THREE.Mesh>(null);
  const pedestal = useRef<THREE.Mesh>(null);
  const box = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Mesh>(null);
  const blob = useBlobTexture();
  const look = useMemo(() => new THREE.Vector3(), []);
  const D = clock.duration;

  useFrame((_, dt) => {
    clock.tick(dt);
    const t = clock.t, p = t / D;
    const g = product.current;
    if (!g) return;

    // defaults
    g.position.set(0, 0, 0);
    g.rotation.set(0, 0.5, 0);
    g.scale.set(1, 1, 1);
    let camPos: [number, number, number] = [0, 2.1, 6.4];
    look.set(0, 1.35, 0);
    let fov = 38;
    let keyI = 2.6, ambI = 0.3;
    const offs: Partial<Record<PartId, [number, number, number]>> = {};
    const rots: Partial<Record<PartId, [number, number, number]>> = {};
    const vis: Partial<Record<PartId, number>> = {};
    if (turntable.current) turntable.current.visible = slug === "360spin";
    if (pedestal.current) pedestal.current.visible = slug === "packshotreveal";
    if (box.current) box.current.visible = slug === "unboxmotion";
    if (lid.current) lid.current.visible = slug === "unboxmotion";

    switch (slug) {
      case "360spin":
        g.rotation.y = p * Math.PI * 2;
        g.position.y = 0.12;
        if (turntable.current) turntable.current.rotation.y = p * Math.PI * 2;
        break;
      case "explodeanimate": {
        const k = ease(inv(0.1, 0.4, p)) * (1 - ease(inv(0.7, 0.95, p)));
        PART_ORDER.forEach((id) => (offs[id] = EXPLODE[id].map((v) => v * k) as [number, number, number]));
        g.rotation.y = 0.5 + p * 1.2;
        camPos = [0, 3.1, 9.2];
        look.set(0, 2.1, 0);
        break;
      }
      case "floatassemble":
        PART_ORDER.forEach((id, i) => {
          const k = ease(inv(0.08 + i * 0.06, 0.45 + i * 0.06, p)) * (1 - ease(inv(0.92, 1, p)));
          const s: [number, number, number] = [(rnd(i) - 0.5) * 7, (rnd(i + 3) - 0.3) * 4 + Math.sin(t * 2 + i) * 0.3, (rnd(i + 6) - 0.5) * 4];
          offs[id] = s.map((v) => v * (1 - k)) as [number, number, number];
          rots[id] = [(1 - k) * (rnd(i + 9) - 0.5) * 4, (1 - k) * (rnd(i + 11) - 0.5) * 4, (1 - k) * (rnd(i + 13) - 0.5) * 4];
        });
        g.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.2;
        camPos = [0, 2.6, 8.2];
        break;
      case "rotatereveal": {
        const k = ease(inv(0.05, 0.75, p));
        g.rotation.y = lerp(Math.PI + 0.5, 0.35, k);
        keyI = lerp(0.05, 2.8, k);
        ambI = lerp(0.04, 0.35, k);
        break;
      }
      case "packshotreveal": {
        const k = easeOutBack(inv(0.1, 0.55, p));
        const ped = clamp(k);
        if (pedestal.current) {
          pedestal.current.scale.y = Math.max(0.01, ped);
          pedestal.current.position.y = 0.3 * ped;
        }
        g.position.y = 0.6 * k;
        g.rotation.y = lerp(1.6, 0.25, ease(inv(0.1, 0.7, p)));
        const c = ease(inv(0.1, 0.8, p));
        camPos = [lerp(3.5, 0, c), lerp(1.2, 2.4, c), lerp(5.5, 8, c)];
        look.set(0, lerp(1.2, 1.8, c), 0);
        break;
      }
      case "unboxmotion": {
        const lidK = ease(inv(0.08, 0.3, p));
        if (lid.current) {
          lid.current.position.set(lerp(0, 3.4, lidK), 3.65 + lidK * 1.6, 0);
          lid.current.rotation.z = -lidK * 0.9;
        }
        const rise = ease(inv(0.3, 0.6, p));
        const sink = ease(inv(0.55, 0.75, p));
        if (box.current) box.current.position.y = -sink * 3.9;
        g.position.y = lerp(-0.1, 3.9, rise) - lerp(0, 3.9, ease(inv(0.62, 0.85, p)));
        g.rotation.y = 0.5 + rise * 0.6;
        camPos = [0, 3.4, 9];
        look.set(0, 2, 0);
        break;
      }
      case "hovertilt":
        g.position.y = 0.7 + Math.sin(t * 1.6) * 0.18;
        g.rotation.set(Math.sin(t * 1.1) * 0.12, 0.5 + Math.sin(t * 0.5) * 0.25, Math.cos(t * 0.9) * 0.1);
        break;
      case "dropimpact": {
        const fall = 0.9;
        let y = 0, squash = 0;
        if (t < fall) y = lerp(7, 0, (t / fall) ** 2);
        else {
          const b = t - fall;
          const b1 = 0.55;
          if (b < b1) y = 1.0 * Math.sin((b / b1) * Math.PI);
          else if (b < b1 + 0.3) y = 0.25 * Math.sin(((b - b1) / 0.3) * Math.PI);
          squash = Math.max(0, 1 - b / 0.12) * 0.18 + Math.max(0, 1 - Math.abs(b - b1) / 0.08) * 0.08;
        }
        g.position.y = y;
        g.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
        camPos = [0, 2.2, 7.2];
        break;
      }
      case "assemblysequence":
        PART_ORDER.forEach((id, i) => {
          const start = 0.05 + i * 0.12;
          const k = easeOutBack(inv(start, start + 0.1, p));
          vis[id] = p > start ? 1 : 0;
          offs[id] = id === "logo" ? [0, 0, (1 - k) * 2.5] : [0, (1 - k) * 3.5, 0];
        });
        if (p > 0.95) PART_ORDER.forEach((id) => (vis[id] = 1 - inv(0.95, 1, p)));
        g.rotation.y = 0.6;
        camPos = [0, 2.8, 8];
        break;
      case "zoomintodetail": {
        const k = ease(inv(0.1, 0.8, p));
        g.rotation.y = 0;
        camPos = [lerp(2.5, 0.25, k), lerp(2.4, 1.5, k), lerp(7.2, 2.1, k)];
        look.set(0, lerp(1.4, 1.45, k), lerp(0, 1, k));
        fov = lerp(38, 30, k);
        break;
      }
    }

    PART_ORDER.forEach((id) => {
      const m = parts.current[id];
      if (!m) return;
      const h = HOME[id], o = offs[id] ?? [0, 0, 0], r = rots[id] ?? [0, 0, 0];
      m.position.set(h[0] + o[0], h[1] + o[1], h[2] + o[2]);
      m.rotation.set(...((id === "ring" ? [Math.PI / 2 + r[0], r[1], r[2]] : r) as [number, number, number]));
      m.visible = (vis[id] ?? 1) > 0.01;
    });

    camera.position.set(...camPos);
    camera.lookAt(look);
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (key.current) key.current.intensity = keyI;
    if (fill.current) fill.current.intensity = ambI;
    if (shadow.current) {
      const hgt = Math.max(0, g.position.y);
      const s = 3.2 * (1 + hgt * 0.15);
      shadow.current.scale.set(s, s, s);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = clamp(0.85 - hgt * 0.12) * (slug === "unboxmotion" && g.position.y > 0.2 ? 0.4 : 1);
    }
  });

  const gold = <meshStandardMaterial color="#C5A46D" metalness={0.85} roughness={0.25} />;
  const dark = <meshStandardMaterial color="#1d2027" metalness={0.4} roughness={0.45} />;

  return (
    <>
      <color attach="background" args={["#17191e"]} />
      <fog attach="fog" args={["#17191e", 10, 26]} />
      <ambientLight ref={fill} intensity={0.35} />
      <hemisphereLight args={["#f3efe6", "#2a2d33", 0.6]} />
      <spotLight ref={key} position={[4, 7, 5]} angle={0.55} penumbra={0.8} decay={0} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5, 4, -4]} intensity={1.6} color="#e6d6b8" />
      <directionalLight position={[-3, 4, 4]} intensity={0.5} />

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#34373e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 8, -10]}>
        <planeGeometry args={[60, 20]} />
        <meshStandardMaterial color="#1a1e28" roughness={1} />
      </mesh>
      {blob && (
        <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={blob} transparent depthWrite={false} />
        </mesh>
      )}
      <mesh ref={turntable} position={[0, 0.06, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.8, 1.9, 0.12, 48]} />
        <meshStandardMaterial color="#2a2f3a" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh ref={pedestal} position={[0, 0.3, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.6, 1.6, 0.6, 48]} />
        <meshStandardMaterial color="#e8e2d6" roughness={0.6} />
      </mesh>

      <group ref={product}>
        <mesh ref={(m) => { parts.current.base = m; }} castShadow>
          <cylinderGeometry args={[1.1, 1.15, 0.25, 48]} />
          {dark}
        </mesh>
        <mesh ref={(m) => { parts.current.body = m; }} castShadow receiveShadow>
          <cylinderGeometry args={[1, 1, 2.2, 48]} />
          <meshStandardMaterial color="#bdb7ac" roughness={0.95} />
        </mesh>
        <mesh ref={(m) => { parts.current.logo = m; }} castShadow>
          <boxGeometry args={[0.55, 0.14, 0.05]} />
          {gold}
        </mesh>
        <mesh ref={(m) => { parts.current.ring = m; }} castShadow>
          <torusGeometry args={[0.97, 0.06, 16, 64]} />
          {gold}
        </mesh>
        <mesh ref={(m) => { parts.current.cap = m; }} castShadow>
          <cylinderGeometry args={[0.98, 0.98, 0.18, 48]} />
          {dark}
        </mesh>
        <mesh ref={(m) => { parts.current.button = m; }} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.06, 32]} />
          {gold}
        </mesh>
      </group>

      {/* open-top box used by /unboxmotion */}
      <group ref={box}>
        {[
          [0, 1.8, 1.45, 3, 3.6, 0.1],
          [0, 1.8, -1.45, 3, 3.6, 0.1],
          [1.45, 1.8, 0, 0.1, 3.6, 3],
          [-1.45, 1.8, 0, 0.1, 3.6, 3],
        ].map(([x, y, z, w, h, d], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color="#4a4f5a" roughness={0.7} />
          </mesh>
        ))}
      </group>
      <mesh ref={lid} position={[0, 3.65, 0]} castShadow>
        <boxGeometry args={[3.1, 0.12, 3.1]} />
        <meshStandardMaterial color="#C5A46D" roughness={0.5} metalness={0.3} />
      </mesh>
    </>
  );
}
