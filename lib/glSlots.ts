"use client";
// Caps how many WebGL contexts are alive at once. Browsers allow ~16; we keep well below
// so 100 cards never mean 100 WebGL scenes. Cards outside the viewport release their slot.

import { useEffect, useState } from "react";

const MAX = 8;
const holders: symbol[] = [];
const waiters = new Set<() => void>();
const notify = () => waiters.forEach((w) => w());

export function useGLSlot(wanted: boolean, priority = false) {
  const [granted, setGranted] = useState(false);
  useEffect(() => {
    if (!wanted) return;
    const id = Symbol();
    const tryAcquire = () => {
      if (holders.includes(id)) return;
      if (holders.length < MAX) {
        holders.push(id);
        setGranted(true);
      } else if (priority) {
        // modal / explicit play: evict the oldest card
        holders.shift();
        holders.push(id);
        notify();
        setGranted(true);
      }
    };
    const check = () => {
      if (!holders.includes(id)) {
        setGranted(false);
        tryAcquire();
      }
    };
    waiters.add(check);
    tryAcquire();
    return () => {
      waiters.delete(check);
      const i = holders.indexOf(id);
      if (i >= 0) holders.splice(i, 1);
      setGranted(false);
      notify();
    };
  }, [wanted, priority]);
  return granted;
}
