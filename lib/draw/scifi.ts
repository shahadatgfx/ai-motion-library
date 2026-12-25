import { DAY, DrawFn, NIGHT, TAU, bg, circle, clamp, easeInOut, easeOut, glow, inv, lerp, lerpPlate, noise1, plate, rnd, smooth } from "./helpers";
import { drawFigure } from "./portrait";

const floor = (ctx: CanvasRenderingContext2D, w: number, h: number, y: number) => {
  ctx.fillStyle = "#11151d";
  ctx.fillRect(0, y, w, h - y);
  ctx.strokeStyle = "rgba(80,160,255,0.12)";
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * w * 0.02, y);
    ctx.lineTo(w / 2 + i * w * 0.12, h);
    ctx.stroke();
  }
};

// 71 — teleport: figure dissolves upward in a light column, reappears elsewhere.
const teleportfx: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#0b1020", "#05070d");
  const g = h * 0.86;
  floor(ctx, w, h, g);
  const A = w * 0.3, B = w * 0.7;
  const out = inv(1.2, 2.5, t), inn = inv(3, 4.3, t);
  const reset = smooth(D - 0.5, D, t);
  const drawBeam = (x: number, k: number) => {
    const a = Math.sin(k * Math.PI);
    if (a <= 0) return;
    const gr = ctx.createLinearGradient(x - h * 0.12, 0, x + h * 0.12, 0);
    gr.addColorStop(0, "rgba(90,180,255,0)");
    gr.addColorStop(0.5, `rgba(170,220,255,${0.7 * a})`);
    gr.addColorStop(1, "rgba(90,180,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(x - h * 0.12, 0, h * 0.24, g);
    for (let i = 0; i < 30; i++) circle(ctx, x + (rnd(i) - 0.5) * h * 0.2, g - ((rnd(i + 5) * g + t * h * 0.8) % g), 1.4, `rgba(220,240,255,${a})`);
  };
  const clipFig = (x: number, vis: number) => {
    if (vis <= 0) return;
    ctx.save();
    ctx.beginPath();
    // figure visible from the bottom up to (vis)
    ctx.rect(0, g - h * vis, w, h * vis);
    ctx.clip();
    drawFigure(ctx, x, g, h, 0, 0);
    ctx.restore();
    // scan slices above
    for (let i = 0; i < 6; i++) {
      const y = g - h * vis - i * 6 - (t * 40) % 6;
      ctx.fillStyle = `rgba(150,210,255,${0.5 - i * 0.08})`;
      ctx.fillRect(x - h * 0.08, y, h * 0.16, 2);
    }
  };
  if (reset > 0) { clipFig(A, reset * 0.62); return; }
  clipFig(A, (1 - easeInOut(out)) * 0.62);
  drawBeam(A, out);
  clipFig(B, easeInOut(inn) * 0.62);
  drawBeam(B, inn);
};

// 72 — energy pulse: shockwave rings radiate from a glowing core.
const energypulse: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#0a0f1c", "#04060b");
  const cx = w / 2, cy = h / 2;
  ctx.globalCompositeOperation = "lighter";
  for (let r = 0; r < 4; r++) {
    const k = ((t * 0.6 + r / 4) % 1);
    const R = easeOut(k) * w * 0.55;
    ctx.strokeStyle = `rgba(90,200,255,${(1 - k) * 0.8})`;
    ctx.lineWidth = 2 + (1 - k) * 5;
    circle(ctx, cx, cy, R, undefined, `rgba(90,200,255,${(1 - k) * 0.8})`, 2 + (1 - k) * 5);
  }
  const beat = 0.5 + 0.5 * Math.sin(t * 0.6 * TAU);
  glow(ctx, cx, cy, h * (0.18 + beat * 0.08), "rgba(140,220,255,1)");
  circle(ctx, cx, cy, h * 0.05, "#e8f8ff");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + t;
    ctx.strokeStyle = "rgba(140,220,255,0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * h * 0.07, cy + Math.sin(a) * h * 0.07);
    ctx.lineTo(cx + Math.cos(a + noise1(t * 6 + i) * 0.3) * h * 0.16, cy + Math.sin(a + noise1(t * 6 + i) * 0.3) * h * 0.16);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
};

// 73 — portal open: a swirling ring tears open revealing another world.
const portalopen: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#120c1c", "#06040a");
  const cx = w / 2, cy = h * 0.5;
  const k = easeOut(inv(0.6, 2.6, t)) * (1 - easeInOut(inv(D - 1, D - 0.1, t)));
  const R = h * 0.36 * k;
  if (R > 1) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * 0.75, R, 0, 0, TAU);
    ctx.clip();
    plate(ctx, w, h, { ...lerpPlate(DAY, NIGHT, 0.1), sun: { x: cx, y: cy - h * 0.1, r: h * 0.04, color: "#fff" } });
    ctx.restore();
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * TAU + t * 2.2 + rnd(i) * 0.4;
    const rr = R * (1 + rnd(i + 4) * 0.25) + Math.sin(t * 5 + i) * 2;
    const x = cx + Math.cos(a) * rr * 0.75, y = cy + Math.sin(a) * rr;
    circle(ctx, x, y, 1.6 + rnd(i) * 1.6, `rgba(${200 + rnd(i) * 55},${120 + rnd(i + 1) * 60},255,${0.7 * k})`);
  }
  glow(ctx, cx, cy, R * 1.5, "rgba(170,90,255,0.35)", k);
  ctx.globalCompositeOperation = "source-over";
};

// 74 — holo activate: projector cone + flickering wireframe globe with scanlines.
const holoactivate: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#071019", "#03070b");
  const cx = w / 2, base = h * 0.85;
  const on = smooth(0.8, 1.6, t) * (1 - smooth(D - 0.5, D, t));
  const flick = on > 0 && on < 1 ? (rnd(Math.floor(t * 30)) > 0.4 ? 1 : 0.2) : on;
  ctx.fillStyle = "#1b2633";
  ctx.beginPath();
  ctx.ellipse(cx, base, h * 0.16, h * 0.04, 0, 0, TAU);
  ctx.fill();
  circle(ctx, cx, base - 3, h * 0.03, `rgba(80,200,255,${0.4 + on * 0.6})`);
  ctx.fillStyle = `rgba(80,200,255,${0.12 * flick})`;
  ctx.beginPath();
  ctx.moveTo(cx - h * 0.03, base);
  ctx.lineTo(cx - h * 0.26, h * 0.12);
  ctx.lineTo(cx + h * 0.26, h * 0.12);
  ctx.lineTo(cx + h * 0.03, base);
  ctx.fill();
  if (flick > 0) {
    const gy = h * 0.42 + Math.sin(t * 2) * 3, R = h * 0.2;
    ctx.strokeStyle = `rgba(120,220,255,${0.85 * flick})`;
    ctx.lineWidth = 1.2;
    const jitter = on < 1 ? (rnd(Math.floor(t * 40)) - 0.5) * 8 : 0;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI + t * 0.8;
      ctx.beginPath();
      ctx.ellipse(cx + jitter, gy, Math.abs(Math.cos(a)) * R, R, 0, 0, TAU);
      ctx.stroke();
    }
    for (let i = 1; i < 5; i++) {
      const y = (i / 5) * 2 - 1;
      ctx.beginPath();
      ctx.ellipse(cx + jitter, gy + y * R, Math.sqrt(1 - y * y) * R, R * 0.12, 0, 0, TAU);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(cx - R * 1.2, y, R * 2.4, 1);
    }
  }
};

// 75 — force field: hex-grid dome rises from the ground and seals.
const forcefieldup: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#0a0f18", "#05070b");
  const g = h * 0.85;
  floor(ctx, w, h, g);
  drawFigure(ctx, w / 2, g, h * 0.8, 0, 0, 0, "#3a4b6a");
  const k = easeInOut(inv(1, 3, t)) * (1 - easeInOut(inv(D - 0.8, D - 0.1, t)));
  const R = h * 0.5, cx = w / 2;
  const top = g - R * k;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, g, R * 1.1, R, 0, Math.PI, TAU);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(0, top, w, g - top);
  ctx.clip();
  ctx.fillStyle = "rgba(80,190,255,0.12)";
  ctx.fillRect(0, 0, w, h);
  const hs = h * 0.05;
  for (let row = 0; row < 14; row++)
    for (let col = 0; col < 30; col++) {
      const x = cx - R * 1.2 + col * hs * 1.5, y = g - row * hs * 0.87 - (col % 2) * hs * 0.43;
      const shimmer = 0.25 + 0.4 * Math.max(0, Math.sin(t * 3 - row * 0.5 + col * 0.3));
      ctx.strokeStyle = `rgba(120,210,255,${shimmer})`;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) ctx.lineTo(x + Math.cos((s / 6) * TAU) * hs * 0.5, y + Math.sin((s / 6) * TAU) * hs * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
  ctx.restore();
  ctx.strokeStyle = "rgba(160,230,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, g, R * 1.1, R, 0, Math.PI, TAU);
  ctx.save();
  ctx.clip();
  ctx.restore();
  if (k > 0) {
    ctx.fillStyle = "rgba(180,235,255,0.9)";
    const yy = top;
    const half = Math.sqrt(Math.max(0, 1 - ((g - yy) / R) ** 2)) * R * 1.1;
    ctx.fillRect(cx - half, yy - 1, half * 2, 2);
  }
};

// 76 — time warp: radial hyperspace streaks accelerate; clock hands spin faster.
const timewarp: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#05060c", "#05060c");
  const sp = 0.2 + easeInOut(inv(0, D * 0.6, t)) * 3 * (1 - smooth(D - 1.5, D, t));
  const cx = w / 2, cy = h / 2;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 160; i++) {
    const a = rnd(i) * TAU;
    const z = ((rnd(i + 9) + t * sp * 0.4) % 1);
    const r1 = z * z * w * 0.8, r2 = r1 + sp * z * w * 0.12;
    ctx.strokeStyle = `rgba(${170 + rnd(i) * 80},${180 + rnd(i + 1) * 60},255,${z})`;
    ctx.lineWidth = 1 + z;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
  circle(ctx, cx, cy, h * 0.12, "rgba(11,13,18,0.8)", "#C0C8D2", 2);
  const ang = t * sp * 6;
  ctx.strokeStyle = "#F5F5F5";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ang) * h * 0.09, cy - Math.cos(ang) * h * 0.09);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ang / 12) * h * 0.06, cy - Math.cos(ang / 12) * h * 0.06);
  ctx.stroke();
};

// 77 — gravity flip: objects lift off, rotate and float upward, then drop back.
const gravityflip: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#1a1f2b", "#0e1118");
  const g = h * 0.85;
  ctx.fillStyle = "#2a3040";
  ctx.fillRect(0, g, w, h - g);
  const objs = [[0.18, 0.08, "#C0C8D2", "box"], [0.35, 0.06, "#8fb3ff", "ball"], [0.52, 0.1, "#e87a6a", "box"], [0.68, 0.05, "#7fd1a8", "ball"], [0.84, 0.07, "#d0d0d0", "box"]] as const;
  objs.forEach(([fx, s, c, kind], i) => {
    const lift = easeInOut(inv(1.2 + i * 0.12, 3.6 + i * 0.12, t));
    const drop = inv(D - 1.6, D - 1.6 + 0.6, t);
    const up = lift * (1 - drop);
    const float = Math.sin(t * 1.4 + i) * h * 0.02 * up;
    const y = g - s * h - up * h * (0.4 + rnd(i) * 0.3) + float + (drop > 0 && drop < 1 ? 0 : 0);
    const yy = drop > 0 ? lerp(g - s * h - lift * h * (0.4 + rnd(i) * 0.3), g - s * h, clamp(drop) ** 2) : y;
    ctx.save();
    ctx.translate(fx * w, yy + s * h * 0.5);
    ctx.rotate(up * (rnd(i + 3) - 0.5) * 2);
    ctx.fillStyle = c;
    if (kind === "box") ctx.fillRect(-s * h * 0.5, -s * h * 0.5, s * h, s * h);
    else circle(ctx, 0, 0, s * h * 0.5, c);
    ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${0.35 * (1 - up)})`;
    ctx.beginPath();
    ctx.ellipse(fx * w, g + 2, s * h * 0.6 * (1 - up * 0.5), 3, 0, 0, TAU);
    ctx.fill();
  });
};

// 78 — dimension shift: scene slices into strips with RGB split and palette inversion.
const dimensionshift: DrawFn = (ctx, t, w, h, D) => {
  const glitch = Math.sin(clamp(inv(2, 5, t)) * Math.PI);
  const flip = t > 3.5 && t < D - 0.5 ? 1 : 0;
  plate(ctx, w, h, flip ? { skyTop: [40, 10, 60], skyBottom: [200, 60, 140], ground: [20, 60, 80], building: [80, 240, 220], windows: 1, sun: { x: w * 0.2, y: h * 0.25, r: h * 0.06, color: "#ff6fd8" } } : { ...DAY, windows: 0.2, sun: { x: w * 0.8, y: h * 0.2, r: h * 0.04, color: "#fff2c8" } });
  if (glitch > 0.02) {
    const strips = 14;
    for (let i = 0; i < strips; i++) {
      const y = (i / strips) * h, sh = h / strips;
      const off = (rnd(i + Math.floor(t * 12) * 7) - 0.5) * w * 0.15 * glitch;
      ctx.drawImage(ctx.canvas, 0, y * (ctx.canvas.height / h), ctx.canvas.width, sh * (ctx.canvas.height / h), off, y, w, sh);
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(255,0,60,${0.15 * glitch})`;
    ctx.fillRect(6 * glitch, 0, w, h);
    ctx.fillStyle = `rgba(0,200,255,${0.15 * glitch})`;
    ctx.fillRect(-6 * glitch, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }
};

// 79 — power up: aura charges with rising particles then a bright burst.
const powerup: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#0d0c14", "#050409");
  const g = h * 0.88;
  floor(ctx, w, h, g);
  const charge = smooth(0.5, D * 0.6, t);
  const burst = inv(D * 0.6, D * 0.6 + 0.6, t);
  const after = t > D * 0.6 ? 1 - smooth(D - 1, D, t) : charge;
  glow(ctx, w / 2, g - h * 0.3, h * (0.25 + after * 0.3) * (1 + Math.sin(t * 20) * 0.03), "rgba(255,200,80,0.7)", after);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 70; i++) {
    const age = ((t * (0.6 + charge) + rnd(i)) % 1);
    const x = w / 2 + (rnd(i + 3) - 0.5) * h * 0.4 * (1 - age * 0.5);
    circle(ctx, x, g - age * h * 0.7, 1.5 + rnd(i) * 1.5, `rgba(255,${190 + rnd(i) * 60},90,${(1 - age) * after})`);
  }
  ctx.globalCompositeOperation = "source-over";
  drawFigure(ctx, w / 2, g, h, 0, 0, 0, "#3b2f55");
  if (burst > 0 && burst < 1) {
    ctx.fillStyle = `rgba(255,240,200,${(1 - burst) * 0.85})`;
    ctx.fillRect(0, 0, w, h);
    circle(ctx, w / 2, g - h * 0.3, burst * w * 0.8, undefined, `rgba(255,220,140,${1 - burst})`, 6);
  }
};

// 80 — scanline reveal: a bright line sweeps down; above it the subject is revealed (wireframe → solid).
const scanlinereveal: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#060a10", "#030507");
  const k = easeInOut(inv(0.5, D * 0.7, t));
  const y = lerp(-4, h + 4, k);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, y);
  ctx.clip();
  plate(ctx, w, h, { ...DAY, windows: 0.3, sun: { x: w * 0.8, y: h * 0.2, r: h * 0.04, color: "#fff2c8" }, shadowLen: -0.4 });
  ctx.restore();
  // wireframe below the line
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y, w, h - y);
  ctx.clip();
  ctx.strokeStyle = "rgba(90,200,255,0.4)";
  for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let yy = 0; yy < h; yy += 16) { ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke(); }
  ctx.strokeStyle = "rgba(120,220,255,0.8)";
  ctx.strokeRect(w * 0.36, h * 0.56, w * 0.32, h * 0.1);
  ctx.strokeRect(w * 0.31, h * 0.46, w * 0.256, h * 0.1);
  ctx.restore();
  glow(ctx, w / 2, y, w * 0.6, "rgba(120,220,255,0.25)");
  ctx.fillStyle = "#bfefff";
  ctx.fillRect(0, y - 1, w, 2);
};

export const scifi: Record<string, DrawFn> = {
  teleportfx, energypulse, portalopen, holoactivate, forcefieldup, timewarp, gravityflip, dimensionshift, powerup, scanlinereveal,
};
