"use client";
import { useEffect, useRef, useState } from "react";
import type { PreviewClock } from "@/lib/clock";

/** HTML5 video bound to the shared preview clock (play / pause / replay / speed / loop). */
export function VideoPreview({ src, clock, active }: { src: string; clock: PreviewClock; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(active);
  const [error, setError] = useState(false);
  useEffect(() => { if (active) setLoaded(true); }, [active]);
  useEffect(() => setError(false), [src]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let lastReset = clock.resetCount;
    const sync = () => {
      v.playbackRate = clock.speed;
      v.loop = clock.loop;
      if (clock.resetCount !== lastReset) v.currentTime = 0; // replay
      lastReset = clock.resetCount;
      if (clock.playing && active) v.play().catch(() => {});
      else v.pause();
    };
    sync();
    return clock.subscribe(sync);
  }, [clock, active, loaded]);

  if (error)
    return <div className="flex h-full w-full items-center justify-center bg-bg2 p-4 text-center text-xs text-muted">This video couldn’t be loaded. Check the URL or file format (MP4/WebM).</div>;

  return (
    <video
      ref={ref}
      src={loaded ? src : undefined}
      className="h-full w-full bg-black object-cover"
      muted
      playsInline
      onEnded={() => { if (!clock.loop) clock.setPlaying(false); }}
      preload={active ? "auto" : "none"}
      onError={() => setError(true)}
      onTimeUpdate={(e) => { clock.t = e.currentTarget.currentTime; }}
    />
  );
}
