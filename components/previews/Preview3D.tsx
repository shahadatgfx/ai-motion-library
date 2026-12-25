"use client";
import { useCallback, useId, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Box, Play } from "lucide-react";
import { ArchScene } from "@/components/three/ArchScene";
import { StudioScene } from "@/components/three/StudioScene";
import { useGLSlot } from "@/lib/glSlots";
import type { PreviewClock } from "@/lib/clock";
import type { MotionCode } from "@/lib/codes";

/**
 * Mounts a WebGL scene only while the card is visible and a GL slot is free.
 * Unmounting releases the context, so scrolling through 100 cards never accumulates scenes.
 */
export function Preview3D({ code, clock, active, priority = false }: { code: MotionCode; clock: PreviewClock; active: boolean; priority?: boolean }) {
  const [requested, setRequested] = useState(false);
  const granted = useGLSlot(active, priority || requested);
  const fid = useId().replace(/:/g, "");
  const blurEl = useRef<SVGFEGaussianBlurElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const lastBlur = useRef(0);

  // horizontal-only motion blur for /whippan, applied as an SVG filter on the canvas
  const onMotionBlur = useCallback(
    (px: number) => {
      if (Math.abs(px - lastBlur.current) < 0.3) return;
      lastBlur.current = px;
      blurEl.current?.setAttribute("stdDeviation", `${px.toFixed(1)} 0`);
      if (wrap.current) wrap.current.style.filter = px > 0.5 ? `url(#mb-${fid})` : "none";
    },
    [fid],
  );

  if (!granted) {
    return (
      <button
        type="button"
        onClick={() => setRequested(true)}
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#1e2533] to-[#0f1218] text-muted transition hover:text-fg"
        aria-label={`Play ${code.code} 3D preview`}
      >
        {active ? <Play className="h-6 w-6 text-accent" aria-hidden /> : <Box className="h-6 w-6 text-accent/70" aria-hidden />}
        <span className="text-[11px] uppercase tracking-widest">{active ? "Play 3D preview" : "3D Simulation"}</span>
      </button>
    );
  }

  return (
    <div ref={wrap} className="h-full w-full">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={`mb-${fid}`} x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur ref={blurEl} stdDeviation="0 0" />
        </filter>
      </svg>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 45, near: 0.1, far: 600, position: [18, 5, 22] }}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      >
        {code.engine === "arch3d" ? (
          <ArchScene slug={code.slug} clock={clock} onBlur={code.slug === "whippan" ? onMotionBlur : undefined} />
        ) : (
          <StudioScene slug={code.slug} clock={clock} />
        )}
      </Canvas>
    </div>
  );
}
