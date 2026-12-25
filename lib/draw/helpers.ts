// Shared 2D drawing helpers. Every 2D preview is a pure function of time t (seconds),
// so replay, pause and speed changes are deterministic.

export type Ctx = CanvasRenderingContext2D;
export type DrawFn = (ctx: Ctx, t: number, w: number, h: number, D: number) => void;

export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const inv = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const smooth = (a: number, b: number, v: number) => {
  const x = inv(a, b, v);
  return x * x * (3 - 2 * x);
};
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x: number) => clamp(x) ** 3;
export const easeOutBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(clamp(x) - 1, 3) + c1 * Math.pow(clamp(x) - 1, 2);
};
export const easeOutElastic = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
/** 0→1→0 over the loop with holds. */
export const pingPong = (p: number, hold = 0.15) => {
  const x = p < 0.5 ? inv(hold / 2, 0.5 - hold / 2, p) : 1 - inv(0.5 + hold / 2, 1 - hold / 2, p);
  return easeInOut(x);
};
export const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};
export const noise1 = (x: number) => {
  const i = Math.floor(x), f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(rnd(i), rnd(i + 1), u) * 2 - 1;
};

export const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
export const mix = (c1: [number, number, number], c2: [number, number, number], t: number) =>
  `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
export const mixA = (c1: [number, number, number], c2: [number, number, number], t: number): [number, number, number] => [
  lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t),
];
export const rgb = (c: [number, number, number], a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export const GOLD = "#C5A46D";

export function bg(ctx: Ctx, w: number, h: number, top = "#141821", bottom = "#0B0D12") {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function circle(ctx: Ctx, x: number, y: number, r: number, fill?: string, stroke?: string, lw = 1) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function label(ctx: Ctx, text: string, x: number, y: number, size = 11, color = "rgba(245,245,245,0.75)", align: CanvasTextAlign = "left") {
  ctx.font = `600 ${size}px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

/** Small HUD chip in the corner, e.g. "SPEED 25%". */
export function hud(ctx: Ctx, text: string, w: number, h: number) {
  const s = Math.max(9, h * 0.05);
  ctx.font = `600 ${s}px ui-monospace, monospace`;
  const tw = ctx.measureText(text).width;
  // bottom-center so it never collides with the card's badge (top-left) or heart (top-right)
  const x = w / 2 - tw / 2, y = h - s * 2.6;
  ctx.fillStyle = "rgba(11,13,18,0.65)";
  roundRect(ctx, x - s * 0.7, y, tw + s * 1.4, s * 1.8, s * 0.5);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + s * 0.9);
}

export interface PlateOpts {
  skyTop: [number, number, number];
  skyBottom: [number, number, number];
  ground: [number, number, number];
  building: [number, number, number];
  windows?: number; // 0..1 window light amount
  windowSeedThreshold?: boolean; // windows switch on individually
  sun?: { x: number; y: number; r: number; color: string } | null;
  horizon?: number; // fraction of height
  shadowLen?: number; // building shadow length factor (+ right / - left)
}

/** Reusable 2D architectural plate: sky, hills, modern house, ground, water. */
export function plate(ctx: Ctx, w: number, h: number, o: PlateOpts) {
  const hy = h * (o.horizon ?? 0.66);
  const g = ctx.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, rgb(o.skyTop));
  g.addColorStop(1, rgb(o.skyBottom));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, hy + 1);
  if (o.sun) glow(ctx, o.sun.x, o.sun.y, o.sun.r * 4, o.sun.color, 0.55), circle(ctx, o.sun.x, o.sun.y, o.sun.r, o.sun.color);
  // distant hills
  ctx.fillStyle = rgb(mixA(o.skyBottom, o.ground, 0.55));
  ctx.beginPath();
  ctx.moveTo(0, hy);
  for (let x = 0; x <= w; x += w / 20) ctx.lineTo(x, hy - h * 0.05 - Math.sin(x / w * 7) * h * 0.025 - Math.sin(x / w * 17) * h * 0.01);
  ctx.lineTo(w, hy);
  ctx.fill();
  // ground
  ctx.fillStyle = rgb(o.ground);
  ctx.fillRect(0, hy, w, h - hy);
  // water strip
  ctx.fillStyle = rgb(mixA(o.skyBottom, o.ground, 0.35), 0.9);
  ctx.fillRect(0, h * 0.86, w, h * 0.14);
  // building: two stacked boxes, cantilever
  const bx = w * 0.36, bw = w * 0.32, by = hy - h * 0.2;
  if (o.shadowLen) {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.moveTo(bx + (o.shadowLen > 0 ? bw : 0), hy);
    ctx.lineTo(bx + (o.shadowLen > 0 ? bw : 0) + o.shadowLen * w * 0.3, hy + h * 0.08);
    ctx.lineTo(bx + (o.shadowLen > 0 ? 0 : bw) + o.shadowLen * w * 0.3, hy + h * 0.08);
    ctx.lineTo(bx + (o.shadowLen > 0 ? 0 : bw), hy);
    ctx.fill();
  }
  ctx.fillStyle = rgb(o.building);
  ctx.fillRect(bx, by + h * 0.1, bw, h * 0.1);
  ctx.fillRect(bx - w * 0.05, by, bw * 0.8, h * 0.1);
  ctx.fillStyle = rgb(mixA(o.building, [255, 255, 255], 0.15));
  ctx.fillRect(bx - w * 0.05, by - h * 0.008, bw * 0.8, h * 0.008);
  // windows
  const wl = o.windows ?? 0;
  const winCols = 7;
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < winCols; c++) {
      const on = o.windowSeedThreshold ? (rnd(r * 13 + c * 7) < wl ? 1 : 0) : wl;
      const wx = (r === 0 ? bx - w * 0.04 : bx + w * 0.01) + c * (bw * (r === 0 ? 0.74 : 0.92)) / winCols;
      const wy = by + r * h * 0.1 + h * 0.022;
      ctx.fillStyle = on > 0 ? `rgba(255,${200 + on * 20},${120 + on * 40},${0.25 + on * 0.75})` : "rgba(150,180,200,0.25)";
      ctx.fillRect(wx, wy, (bw / winCols) * 0.62, h * 0.055);
      if (on > 0.5) glow(ctx, wx + bw / winCols / 3, wy + h * 0.03, h * 0.06, "rgba(255,200,120,0.5)", on * 0.5);
    }
  // trees
  for (let i = 0; i < 6; i++) {
    const tx = w * (0.08 + i * 0.17 + (i > 1 ? 0.06 : 0)), ty = hy + h * 0.02;
    ctx.fillStyle = rgb(mixA(o.ground, [0, 0, 0], 0.35));
    circle(ctx, tx, ty - h * 0.07, h * 0.055, rgb(mixA(o.ground, [20, 40, 20], 0.5)));
    ctx.fillRect(tx - 1.5, ty - h * 0.03, 3, h * 0.04);
  }
}

export const DAY: PlateOpts = {
  skyTop: [96, 150, 210], skyBottom: [190, 214, 232], ground: [86, 112, 74], building: [218, 214, 206],
};
export const NIGHT: PlateOpts = {
  skyTop: [8, 12, 28], skyBottom: [28, 36, 64], ground: [18, 24, 22], building: [52, 54, 62],
};
export const GOLDEN: PlateOpts = {
  skyTop: [120, 110, 160], skyBottom: [250, 180, 110], ground: [110, 96, 60], building: [236, 200, 160],
};

export function lerpPlate(a: PlateOpts, b: PlateOpts, t: number): PlateOpts {
  return {
    ...a,
    skyTop: mixA(a.skyTop, b.skyTop, t),
    skyBottom: mixA(a.skyBottom, b.skyBottom, t),
    ground: mixA(a.ground, b.ground, t),
    building: mixA(a.building, b.building, t),
  };
}

/** Sample n points around a parametric closed shape. */
export function shapePoints(kind: "circle" | "star" | "heart" | "ngon", n: number, r: number, sides = 5): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - Math.PI / 2;
    if (kind === "circle") pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    else if (kind === "star") {
      const k = (i / n) * 10;
      const f = k - Math.floor(k);
      const isOuter = Math.floor(k) % 2 === 0;
      const rr = isOuter ? lerp(r, r * 0.45, f) : lerp(r * 0.45, r, f);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    } else if (kind === "heart") {
      const tt = (i / n) * TAU;
      const x = 16 * Math.sin(tt) ** 3;
      const y = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt));
      pts.push([(x / 17) * r, (y / 17) * r]);
    } else {
      const seg = (i / n) * sides;
      const s = Math.floor(seg), f = seg - s;
      const a1 = (s / sides) * TAU - Math.PI / 2, a2 = ((s + 1) / sides) * TAU - Math.PI / 2;
      pts.push([lerp(Math.cos(a1), Math.cos(a2), f) * r, lerp(Math.sin(a1), Math.sin(a2), f) * r]);
    }
  }
  return pts;
}

export function polyPath(ctx: Ctx, pts: [number, number][], cx: number, cy: number) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)));
  ctx.closePath();
}

/** Jagged lightning bolt path points from (x1,y1) to (x2,y2). */
export function boltPoints(x1: number, y1: number, x2: number, y2: number, seed: number, depth = 6, jitter = 0.3): [number, number][] {
  let pts: [number, number][] = [[x1, y1], [x2, y2]];
  let disp = Math.hypot(x2 - x1, y2 - y1) * jitter;
  for (let d = 0; d < depth; d++) {
    const next: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      next.push([ax, ay], [(ax + bx) / 2 + (rnd(seed + d * 97 + i * 13) - 0.5) * disp, (ay + by) / 2]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    disp /= 2;
  }
  return pts;
}
