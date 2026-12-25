"use client";
import { useEffect, useMemo, useReducer } from "react";
import { PreviewClock } from "../clock";

/** Creates a stable clock and re-renders the owner when play/speed state changes. */
export function useClock(autoplay: boolean, duration = 8) {
  const clock = useMemo(() => new PreviewClock(duration), [duration]);
  const [, force] = useReducer((x: number) => x + 1, 0);
  useEffect(() => clock.subscribe(force), [clock]);
  useEffect(() => {
    clock.setPlaying(autoplay);
  }, [autoplay, clock]);
  return clock;
}
