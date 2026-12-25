// A tiny mutable clock shared between a preview's controls and its renderer.
// Renderers read it every frame without causing React re-renders.
export class PreviewClock {
  t = 0;
  playing = true;
  speed = 1;
  loop = true;
  resetCount = 0;
  duration: number;
  private listeners = new Set<() => void>();
  constructor(duration = 8) {
    this.duration = duration;
  }
  tick(dt: number) {
    if (!this.playing) return;
    // clamp dt so a backgrounded tab doesn't jump ahead
    this.t += Math.min(dt, 0.1) * this.speed;
    if (this.t >= this.duration) {
      if (this.loop) this.t %= this.duration;
      else {
        this.t = this.duration - 0.0001;
        this.playing = false;
        this.emit();
      }
    }
  }
  reset() {
    this.t = 0;
    this.resetCount++;
    if (!this.loop) this.playing = true;
    this.emit();
  }
  setPlaying(p: boolean) {
    this.playing = p;
    this.emit();
  }
  setSpeed(s: number) {
    this.speed = s;
    this.emit();
  }
  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
  private emit() {
    this.listeners.forEach((f) => f());
  }
}
