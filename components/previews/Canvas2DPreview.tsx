"use client";
import { useEffect, useRef } from "react";
import { DRAW_REGISTRY } from "@/lib/draw/registry";
import type { PreviewClock } from "@/lib/clock";

/** Renders a 2D procedural demonstration. Animates only while `active` (in viewport). */
export function Canvas2DPreview({ slug, clock, active }: { slug: string; clock: PreviewClock; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const draw = DRAW_REGISTRY[slug];
    const ctx = c.getContext("2d");
    if (!ctx || !draw) return;

    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: Math.max(1, r.width), h: Math.max(1, r.height), dpr };
      c.width = Math.round(size.current.w * dpr);
      c.height = Math.round(size.current.h * dpr);
      render();
    };
    const render = () => {
      const { w, h, dpr } = size.current;
      if (!w) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      // poster frame for idle cards: a representative moment rather than frame 0
      const t = !active && clock.t === 0 ? clock.duration * 0.45 : clock.t;
      draw(ctx, t, w, h, clock.duration);
      ctx.restore();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    resize();

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      clock.tick((now - last) / 1000);
      last = now;
      render();
      raf = requestAnimationFrame(loop);
    };
    if (active) raf = requestAnimationFrame((n) => { last = n; loop(n); });
    const unsub = clock.subscribe(render);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unsub();
    };
  }, [slug, clock, active]);

  return <canvas ref={ref} className="block h-full w-full" aria-hidden />;
}
