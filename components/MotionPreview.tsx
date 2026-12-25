"use client";
import { Canvas2DPreview } from "./previews/Canvas2DPreview";
import dynamic from "next/dynamic";
import { Box } from "lucide-react";
import { VideoPreview } from "./previews/VideoPreview";
import type { PreviewClock } from "@/lib/clock";
import type { MotionCode } from "@/lib/codes";
import { DRAW_REGISTRY } from "@/lib/draw/registry";
import type { ResolvedSource } from "./usePreviewSource";

// Three.js is code-split: it only downloads when a 3D preview first becomes visible.
const Preview3D = dynamic(() => import("./previews/Preview3D").then((m) => m.Preview3D), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#1e2533] to-[#0f1218] text-muted">
      <Box className="h-6 w-6 text-accent/70" aria-hidden />
      <span className="text-[11px] uppercase tracking-widest">Loading 3D…</span>
    </div>
  ),
});

export type PreviewLabel = "3D Simulation" | "2D Demonstration" | "AI-Generated Example" | "Preview Coming Soon";

export function labelFor(code: MotionCode, source: ResolvedSource, mode: "auto" | "simulated" = "auto"): PreviewLabel {
  if (mode === "auto" && source.kind !== "simulated") return "AI-Generated Example";
  if (code.engine !== "canvas2d") return "3D Simulation";
  return DRAW_REGISTRY[code.slug] ? "2D Demonstration" : "Preview Coming Soon";
}

export function MotionPreview({
  code, clock, active, source, mode = "auto", priority = false,
}: { code: MotionCode; clock: PreviewClock; active: boolean; source: ResolvedSource; mode?: "auto" | "simulated"; priority?: boolean }) {
  if (mode === "auto" && source.src) return <VideoPreview src={source.src} clock={clock} active={active} />;
  if (code.engine !== "canvas2d") return <Preview3D code={code} clock={clock} active={active} priority={priority} />;
  if (!DRAW_REGISTRY[code.slug])
    return <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted">Preview coming soon</div>;
  return <Canvas2DPreview slug={code.slug} clock={clock} active={active} />;
}
