"use client";

// SCENE A — Architectural environment. A single procedural scene whose camera rig and
// environment (sun, clouds, wind, rain, lights) are driven by the selected motion code.

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sky, Stars } from "@react-three/drei";
import { EffectComposer, DepthOfField } from "@react-three/postprocessing";
import * as THREE from "three";
import type { PreviewClock } from "@/lib/clock";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inv = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pingPong = (p: number, hold = 0.15) => ease(p < 0.5 ? inv(hold / 2, 0.5 - hold / 2, p) : 1 - inv(0.5 + hold / 2, 1 - hold / 2, p));
const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number) => {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(rnd(i), rnd(i + 1), u) * 2 - 1;
};

interface Env {
  sunElev: number; // degrees
  sunAz: number; // degrees, 0 = +z (behind camera), 180 = behind the building
  wind: number; // 0..1
  lights: number; // 0..1 fraction of windows on
  cloudSpeed: number;
  cloudDark: number;
  cloudCover: number;
  rain: number;
  skyline: boolean;
}

function environmentFor(slug: string, t: number, D: number): Env {
  const p = t / D;
  const e: Env = { sunElev: 38, sunAz: 35, wind: 0.12, lights: 0, cloudSpeed: 0.6, cloudDark: 0, cloudCover: 0.5, rain: 0, skyline: false };
  switch (slug) {
    case "daytonight": {
      const k = ease(inv(0.05, 0.8, p));
      e.sunElev = lerp(38, -14, k);
      e.sunAz = lerp(60, 110, k);
      e.lights = inv(0.45, 0.85, p);
      break;
    }
    case "weatherchange": {
      const k = ease(inv(0.1, 0.6, p));
      e.cloudCover = lerp(0.35, 1, k);
      e.cloudDark = k * 0.85;
      e.rain = inv(0.55, 0.75, p);
      e.wind = lerp(0.1, 0.45, k);
      e.cloudSpeed = lerp(0.6, 2, k);
      break;
    }
    case "cloudstimelapse":
      e.cloudSpeed = 9;
      e.cloudCover = 0.85;
      break;
    case "citylightson":
      e.sunElev = -3;
      e.sunAz = 120;
      e.lights = inv(0.08, 0.85, p);
      break;
    case "sunriseopen": {
      const k = ease(inv(0.05, 0.95, p));
      e.sunElev = lerp(-9, 16, k);
      e.sunAz = 175;
      e.lights = 1 - inv(0.2, 0.6, p);
      break;
    }
    case "forestbreeze":
      e.wind = 0.5;
      break;
    case "skylinepan":
      e.sunElev = 12;
      e.sunAz = 150;
      e.skyline = true;
      e.lights = 0.25;
      break;
    case "horizonglow":
      e.sunElev = -1.5 + Math.sin(p * Math.PI) * -2.5;
      e.sunAz = 170;
      e.skyline = true;
      e.lights = 0.6;
      break;
    case "windgust": {
      const g = inv(2.2, 2.8, t) * (1 - inv(4.8, 7, t));
      e.wind = lerp(0.1, 1, g);
      e.cloudSpeed = lerp(0.6, 4, g);
      break;
    }
    case "trackingshot":
    case "whippan":
    case "rackfocus":
      e.skyline = slug === "whippan";
      break;
  }
  return e;
}

interface Rig {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TARGET = V(0, 3, 0);

function rigFor(slug: string, t: number, D: number, out: Rig, carX: number) {
  const p = t / D;
  out.fov = 45;
  out.look.copy(TARGET);
  switch (slug) {
    case "dollyzoom": {
      const k = pingPong(p, 0.2);
      const d = lerp(12, 42, k);
      const kk = Math.tan(THREE.MathUtils.degToRad(27.5)) * 12;
      out.fov = THREE.MathUtils.radToDeg(2 * Math.atan(kk / d));
      const dir = V(0.35, 0.08, 1).normalize();
      out.pos.copy(TARGET).addScaledVector(dir, d);
      break;
    }
    case "orbitshot": {
      const a = p * Math.PI * 2 + 0.5;
      out.pos.set(Math.sin(a) * 22, 6, Math.cos(a) * 22);
      break;
    }
    case "craneup": {
      const k = ease(inv(0.05, 0.9, p));
      out.pos.set(3, lerp(1.2, 20, k), lerp(20, 24, k));
      out.look.set(0, lerp(3.2, 2, k), 0);
      break;
    }
    case "droneswoop": {
      const k = ease(inv(0, 0.92, p));
      const a = lerp(-1.1, 0.35, k);
      const r = lerp(55, 15, k);
      out.pos.set(Math.sin(a) * r, lerp(38, 3.5, k), Math.cos(a) * r);
      out.look.set(0, lerp(0, 3, k), 0);
      break;
    }
    case "handheldwalk": {
      const z = lerp(32, 16, ease(inv(0, 1, p)));
      const step = t * 1.9 * Math.PI * 2;
      out.pos.set(2.5 + Math.sin(step / 2) * 0.12 + noise(t * 3) * 0.05, 1.65 + Math.abs(Math.sin(step / 2)) * 0.07 + noise(t * 5 + 9) * 0.03, z);
      out.look.set(0.5 + noise(t * 1.3 + 4) * 0.35, 3 + noise(t * 1.7 + 2) * 0.2, 0);
      break;
    }
    case "rackfocus":
      out.pos.set(4.6, 2.7, 18.2);
      out.look.set(1.4, 3, 6);
      out.fov = 38;
      break;
    case "whippan": {
      // hold on the building, whip to the city skyline across the lake, hold, whip back
      out.pos.set(10, 2.2, 20);
      const w1 = ease(inv(0.3, 0.36, p)), w2 = ease(inv(0.72, 0.78, p));
      const yawA = Math.atan2(0 - 10, 0 - 20), yawB = Math.atan2(-55 - 10, -85 - 20);
      const a = lerp(yawA, yawB, w1 * (1 - w2));
      const pitchY = lerp(3, 9, w1 * (1 - w2));
      out.look.set(10 + Math.sin(a) * 40, pitchY, 20 + Math.cos(a) * 40);
      break;
    }
    case "pushin": {
      const k = ease(inv(0, 1, p));
      out.pos.set(lerp(6, 2, k), lerp(3.2, 3.6, k), lerp(34, 11, k));
      out.look.set(0.5, 3.5, 0);
      break;
    }
    case "pulloutreveal": {
      const k = ease(inv(0.1, 0.95, p));
      out.pos.set(lerp(1.5, 10, k), lerp(4.6, 8, k), lerp(5.2, 36, k));
      out.look.set(lerp(1.5, 0, k), lerp(4.6, 3, k), lerp(3, 0, k));
      out.fov = lerp(40, 45, k);
      break;
    }
    case "trackingshot":
      out.pos.set(carX - 3, 1.7, 19);
      out.look.set(carX, 1.1, 11);
      out.fov = 40;
      break;
    case "sunriseopen":
    case "horizonglow":
      out.pos.set(lerp(11, 9, p), 2.4, 24);
      out.look.set(0, 6, -40);
      out.fov = 50;
      break;
    case "skylinepan": {
      const yaw = lerp(-0.7, 0.7, ease(p));
      out.pos.set(0, 4, 18);
      out.look.set(Math.sin(yaw) * 60, 6, 18 - Math.cos(yaw) * 60);
      out.fov = 42;
      break;
    }
    case "forestbreeze":
      out.pos.set(-11, 2.2, 19);
      out.look.set(-6, 3.4, 8);
      out.fov = 42;
      break;
    case "windgust":
      out.pos.set(-10 + noise(t * 8) * 0.08 * inv(2.2, 2.8, t) * (1 - inv(4.8, 7, t)), 2.4, 21);
      out.look.set(-3, 3.4, 6);
      break;
    default:
      // gentle establishing drift for environment codes
      out.pos.set(lerp(18, 15, p), 5, lerp(22, 24, p));
  }
}

// --- static layout ----------------------------------------------------------------
const TREES: [number, number, number][] = [
  [-8, 7.5, 1.1], [-11, 4, 1.3], [-12.5, 9, 0.9], [-7, 11.5, 0.8], [7.5, 7, 1], [10, 3, 1.2], [12.5, 8, 0.9], [-14, 0, 1.4],
  [14, -1, 1.3], [-4, 8.5, 0.7], [4.5, 8.8, 0.75], [-16, 14, 1.1], [17, 14, 1.2], [-20, 5, 1.5], [21, 4, 1.4], [-9, -7, 1.3], [9, -8, 1.2],
];

interface Win { pos: [number, number, number]; size: [number, number]; rotY: number }
const WINDOWS: Win[] = (() => {
  const list: Win[] = [];
  for (let i = 0; i < 8; i++) list.push({ pos: [-4.2 + i * 1.2, 1.55, 3.52], size: [1.0, 2.3], rotY: 0 });
  for (let i = 0; i < 10; i++) list.push({ pos: [-3.6 + i * 1.15, 4.75, 3.02], size: [0.95, 2.1], rotY: 0 });
  for (let i = 0; i < 5; i++) list.push({ pos: [5.02, 1.55, 2.4 - i * 1.2], size: [1.0, 2.3], rotY: Math.PI / 2 });
  for (let i = 0; i < 4; i++) list.push({ pos: [7.52, 4.75, 2 - i * 1.2], size: [0.95, 2.1], rotY: Math.PI / 2 });
  return list;
})();

const SKYLINE: [number, number, number, number][] = Array.from({ length: 34 }, (_, i) => [
  -95 + i * 5.8 + rnd(i) * 2, -82 - rnd(i + 4) * 14, 6 + rnd(i + 7) * 30 * (1 - Math.abs(i - 17) / 26), 3 + rnd(i + 2) * 3,
]);

export function ArchScene({ slug, clock, onBlur }: { slug: string; clock: PreviewClock; onBlur?: (px: number) => void }) {
  const { camera, scene } = useThree();
  const sky = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const winMesh = useRef<THREE.InstancedMesh>(null);
  const treeRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, roughness: 1 }), []);
  const lampMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#555" }), []);
  const rain = useRef<THREE.Points>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const car = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Group>(null);
  const dof = useRef<{ target: THREE.Vector3 } | null>(null);
  const skylineMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5d6878", roughness: 0.6, metalness: 0.2, emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0 }), []);
  const rig = useMemo<Rig>(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 45 }), []);
  const lastYaw = useRef(0);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const glassDay = useMemo(() => new THREE.Color("#5f8199"), []);
  const glassNight = useMemo(() => new THREE.Color("#1a2230"), []);
  const lit = useMemo(() => new THREE.Color("#ffcf87"), []);
  const fogDay = useMemo(() => new THREE.Color("#c4d4e2"), []);
  const fogDusk = useMemo(() => new THREE.Color("#e2a37a"), []);
  const fogNight = useMemo(() => new THREE.Color("#0a0f1c"), []);
  const fogStorm = useMemo(() => new THREE.Color("#7c8590"), []);

  const rainGeo = useMemo(() => {
    const n = 1400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (rnd(i) - 0.5) * 60;
      arr[i * 3 + 1] = rnd(i + 1) * 30;
      arr[i * 3 + 2] = (rnd(i + 2) - 0.5) * 50 + 5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const D = clock.duration;

  // place windows once
  const placeWindows = (m: THREE.InstancedMesh | null) => {
    if (!m) return;
    winMesh.current = m;
    WINDOWS.forEach((w, i) => {
      dummy.position.set(...w.pos);
      dummy.rotation.set(0, w.rotY, 0);
      dummy.scale.set(w.size[0], w.size[1], 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, glassDay);
    });
    m.instanceMatrix.needsUpdate = true;
  };

  useFrame((_, dt) => {
    clock.tick(dt);
    const t = clock.t;
    const env = environmentFor(slug, t, D);

    // car
    const carX = lerp(-30, 30, t / D);
    if (car.current) car.current.position.x = carX;

    // camera rig
    rigFor(slug, t, D, rig, carX);
    camera.position.copy(rig.pos);
    camera.lookAt(rig.look);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - rig.fov) > 0.01) {
      cam.fov = rig.fov;
      cam.updateProjectionMatrix();
    }
    if (onBlur) {
      const yaw = Math.atan2(rig.look.x - rig.pos.x, rig.look.z - rig.pos.z);
      const vel = Math.abs(yaw - lastYaw.current) / Math.max(dt, 0.001);
      lastYaw.current = yaw;
      onBlur(slug === "whippan" ? Math.min(28, vel * 2.2) : 0);
    }

    // sun & sky
    const el = THREE.MathUtils.degToRad(env.sunElev), az = THREE.MathUtils.degToRad(env.sunAz);
    const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const skyMat = sky.current?.material as THREE.ShaderMaterial | undefined;
    if (skyMat?.uniforms) {
      skyMat.uniforms.sunPosition.value.copy(dir).multiplyScalar(100);
      skyMat.uniforms.turbidity.value = lerp(6, 14, env.cloudDark);
      skyMat.uniforms.rayleigh.value = env.sunElev < 10 ? lerp(3, 1.2, clamp(env.sunElev / 10)) : 1.2;
    }
    const dayK = clamp((env.sunElev + 4) / 24);
    const storm = env.cloudDark;
    if (sun.current) {
      sun.current.position.copy(dir).multiplyScalar(60);
      sun.current.intensity = clamp(env.sunElev / 8) * 2.6 * (1 - storm * 0.75);
      sun.current.color.setHSL(0.09, 0.9, lerp(0.6, 0.95, clamp(env.sunElev / 30)));
    }
    if (hemi.current) hemi.current.intensity = lerp(0.12, 0.85, dayK) * (1 - storm * 0.4);
    if (stars.current) stars.current.visible = env.sunElev < -2;

    // fog colour follows time of day / weather
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      tmpColor.copy(fogNight).lerp(fogDusk, clamp((env.sunElev + 8) / 10)).lerp(fogDay, clamp((env.sunElev - 4) / 16));
      tmpColor.lerp(fogStorm, storm * 0.8);
      fog.color.copy(tmpColor);
      fog.near = lerp(60, 20, storm);
      fog.far = lerp(220, 90, storm);
    }

    // windows: per-window switch-on order so lights come on one by one
    const m = winMesh.current;
    if (m) {
      for (let i = 0; i < WINDOWS.length; i++) {
        const threshold = rnd(i * 3.7 + 1);
        const on = clamp((env.lights - threshold * 0.9) / 0.1);
        tmpColor.copy(glassNight).lerp(glassDay, dayK).lerp(lit, on);
        m.setColorAt(i, tmpColor);
      }
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    lampMat.color.set(env.lights > 0.05 || env.sunElev < 2 ? "#ffd38f" : "#6b6f78");
    skylineMat.emissiveIntensity = env.skyline ? clamp(1 - dayK * 1.4) * 0.6 : 0;

    // trees: layered sway, wind gust bends further
    treeRefs.current.forEach((g, i) => {
      if (!g) return;
      const w = env.wind;
      const sway = Math.sin(t * (1.4 + w * 2.2) + i * 1.3) * 0.04 * (0.3 + w) + noise(t * 2.5 + i * 7) * 0.03 * w;
      g.rotation.z = -w * 0.22 + sway;
      g.rotation.x = Math.sin(t * 1.1 + i) * 0.02 * (0.3 + w);
      const fol = g.children[1] as THREE.Group | undefined;
      if (fol) fol.children.forEach((c, j) => {
        c.position.x = (c.userData.bx as number) + Math.sin(t * (4 + w * 6) + i + j * 2) * 0.06 * (0.2 + w);
        c.rotation.z = Math.sin(t * (5 + w * 6) + j) * 0.08 * w;
      });
    });

    // clouds
    cloudRefs.current.forEach((c, i) => {
      if (!c) return;
      const base = (c.userData.x0 as number) + t * env.cloudSpeed * (0.8 + rnd(i) * 0.4);
      c.position.x = ((base + 90) % 180 + 180) % 180 - 90;
      c.visible = rnd(i + 30) < env.cloudCover + 0.15;
      c.scale.setScalar((c.userData.s as number) * (1 + env.cloudCover * 0.4));
    });
    cloudMat.color.setRGB(lerp(1, 0.42, storm), lerp(1, 0.44, storm), lerp(1, 0.48, storm));
    if (env.sunElev < 4) cloudMat.color.lerp(tmpColor.set(env.sunElev > -6 ? "#e8a27a" : "#4a5370"), clamp((4 - env.sunElev) / 8));

    // rain
    if (rain.current) {
      rain.current.visible = env.rain > 0.01;
      (rain.current.material as THREE.PointsMaterial).opacity = env.rain * 0.7;
      if (env.rain > 0.01) {
        const pos = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - dt * 22 * clock.speed * (clock.playing ? 1 : 0);
          if (y < 0) y += 30;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }
    }

    // leaves blown by gusts
    if (leaves.current) {
      leaves.current.visible = slug === "windgust" || slug === "forestbreeze";
      if (leaves.current.visible) {
        for (let i = 0; i < 70; i++) {
          const life = 3 + rnd(i) * 2;
          const age = (t + rnd(i + 5) * life) % life;
          const wind = env.wind;
          dummy.position.set(-14 + rnd(i + 1) * 12 + age * wind * 9, 1 + rnd(i + 2) * 5 + Math.sin(age * 3 + i) * 0.6 - age * 0.25, 2 + rnd(i + 3) * 10);
          dummy.rotation.set(age * 4 + i, age * 3, age * 5);
          dummy.scale.setScalar(wind > 0.3 || slug === "forestbreeze" ? 0.14 : 0.0001);
          dummy.updateMatrix();
          leaves.current.setMatrixAt(i, dummy.matrix);
        }
        leaves.current.instanceMatrix.needsUpdate = true;
      }
    }

    // rack focus: move the depth-of-field target between foreground lamp and building
    if (dof.current?.target) {
      const k = pingPong(t / D, 0.35);
      dof.current.target.set(lerp(3.2, 0.5, k), lerp(3.1, 3.4, k), lerp(14, 2.5, k));
    }
  });

  return (
    <>
      <fog attach="fog" args={["#c4d4e2", 60, 220]} />
      <Sky ref={sky as never} distance={4500} sunPosition={[50, 30, 50]} turbidity={6} rayleigh={1.2} mieCoefficient={0.005} mieDirectionalG={0.8} />
      <group ref={stars}>
        <Stars radius={180} depth={40} count={1500} factor={4} fade speed={0.5} />
      </group>
      <hemisphereLight ref={hemi} args={["#cfe3ff", "#4b5a3a", 0.8]} />
      <directionalLight ref={sun} castShadow position={[30, 40, 30]} intensity={2.4} shadow-mapSize={[1024, 1024]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0005} />

      {/* ground, lake, road */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 10]}>
        <planeGeometry args={[220, 70]} />
        <meshStandardMaterial color="#5c7a47" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -45]}>
        <planeGeometry args={[400, 70]} />
        <meshStandardMaterial color="#2b5c78" roughness={0.12} metalness={0.25} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, -10.5]} receiveShadow>
        <planeGeometry args={[220, 1.2]} />
        <meshStandardMaterial color="#c9bc98" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 11]} receiveShadow>
        <planeGeometry args={[220, 4]} />
        <meshStandardMaterial color="#2c2e33" roughness={0.9} />
      </mesh>
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-98 + i * 5, 0.04, 11]}>
          <planeGeometry args={[2, 0.12]} />
          <meshBasicMaterial color="#d8d2b8" />
        </mesh>
      ))}
      {/* driveway & terrace */}
      <mesh rotation-x={-Math.PI / 2} position={[2, 0.035, 6.5]} receiveShadow>
        <planeGeometry args={[3, 6]} />
        <meshStandardMaterial color="#9a958c" roughness={0.9} />
      </mesh>

      {/* building */}
      <group>
        <mesh castShadow receiveShadow position={[0, 1.6, 0]}>
          <boxGeometry args={[10, 3.2, 7]} />
          <meshStandardMaterial color="#e6e2da" roughness={0.75} />
        </mesh>
        <mesh castShadow receiveShadow position={[1.5, 4.75, 0]}>
          <boxGeometry args={[12, 3.1, 6]} />
          <meshStandardMaterial color="#2f3238" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[1.5, 6.38, 0]}>
          <boxGeometry args={[12.6, 0.18, 6.6]} />
          <meshStandardMaterial color="#d9d4ca" roughness={0.7} />
        </mesh>
        {/* wood fins */}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} castShadow position={[-4.85 + i * 0.12, 1.6, 3.55]}>
            <boxGeometry args={[0.06, 3.1, 0.12]} />
            <meshStandardMaterial color="#8a5a3a" />
          </mesh>
        ))}
        <instancedMesh ref={placeWindows} args={[undefined, undefined, WINDOWS.length]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>

      {/* street lamps */}
      {[-16, -6, 6, 16].map((x, i) => (
        <group key={i} position={[x, 0, 13.6]}>
          <mesh castShadow position={[0, 1.6, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 3.2, 8]} />
            <meshStandardMaterial color="#2a2c30" />
          </mesh>
          <mesh position={[0, 3.25, 0]} material={lampMat}>
            <sphereGeometry args={[0.18, 12, 12]} />
          </mesh>
        </group>
      ))}
      {/* foreground lamp used by /rackfocus */}
      {slug === "rackfocus" && (
        <group position={[3.2, 0, 14]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 3, 10]} />
            <meshStandardMaterial color="#1f2125" />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <boxGeometry args={[0.5, 0.3, 0.5]} />
            <meshStandardMaterial color="#C0C8D2" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* trees */}
      {TREES.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s} ref={(g) => { treeRefs.current[i] = g; }}>
          <mesh castShadow position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.12, 0.2, 2.2, 7]} />
            <meshStandardMaterial color="#5a4030" />
          </mesh>
          <group>
            {[[0, 2.8, 0, 1.25], [0.55, 2.4, 0.3, 0.85], [-0.5, 2.5, -0.2, 0.9], [0.1, 3.5, 0.1, 0.8]].map(([fx, fy, fz, fr], j) => (
              <mesh key={j} castShadow position={[fx, fy, fz]} userData={{ bx: fx }}>
                <icosahedronGeometry args={[fr, 1]} />
                <meshStandardMaterial color={j % 2 ? "#3f6b34" : "#4d7d3c"} roughness={0.9} flatShading />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* car for /trackingshot */}
      <group ref={car} position={[-30, 0, 11.6]} visible={slug === "trackingshot"}>
        <mesh castShadow position={[0, 0.55, 0]}>
          <boxGeometry args={[3.6, 0.7, 1.6]} />
          <meshStandardMaterial color="#C0C8D2" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[-0.2, 1.1, 0]}>
          <boxGeometry args={[1.9, 0.55, 1.45]} />
          <meshStandardMaterial color="#1c2026" metalness={0.5} roughness={0.2} />
        </mesh>
        {[[-1.2, 0.8], [1.2, 0.8], [-1.2, -0.8], [1.2, -0.8]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.3, z]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.32, 0.32, 0.2, 14]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
      </group>

      {/* skyline across the lake */}
      <group visible>
        {SKYLINE.map(([x, z, hgt, wd], i) => (
          <mesh key={i} position={[x, hgt / 2, z]} material={skylineMat}>
            <boxGeometry args={[wd, hgt, wd]} />
          </mesh>
        ))}
      </group>

      {/* clouds */}
      {Array.from({ length: 14 }, (_, i) => (
        <group
          key={i}
          ref={(g) => { cloudRefs.current[i] = g; }}
          position={[0, 26 + rnd(i + 3) * 10, -70 + rnd(i + 5) * 80]}
          userData={{ x0: -90 + rnd(i) * 180, s: 1 + rnd(i + 8) * 1.2 }}
        >
          {[[0, 0, 0, 3], [2.8, -0.4, 0.5, 2.3], [-2.6, -0.5, -0.3, 2.2], [1, 0.9, 0, 2], [-1.2, 0.6, 0.6, 1.8]].map(([cx, cy, cz, r], j) => (
            <mesh key={j} position={[cx, cy, cz]} material={cloudMat}>
              <sphereGeometry args={[r, 10, 8]} />
            </mesh>
          ))}
        </group>
      ))}

      <points ref={rain} geometry={rainGeo} visible={false}>
        <pointsMaterial color="#cfd8e3" size={0.09} transparent opacity={0.6} depthWrite={false} />
      </points>
      <instancedMesh ref={leaves} args={[undefined, undefined, 70]} visible={false}>
        <planeGeometry args={[1, 0.6]} />
        <meshStandardMaterial color="#6a8f3a" side={THREE.DoubleSide} />
      </instancedMesh>

      {slug === "rackfocus" && (
        <EffectComposer multisampling={0}>
          <DepthOfField ref={dof as never} target={[3.2, 3.1, 14]} focalLength={0.02} bokehScale={7} height={480} />
        </EffectComposer>
      )}
    </>
  );
}
