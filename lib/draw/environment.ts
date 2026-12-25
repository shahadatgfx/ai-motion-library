import { DrawFn, TAU, circle, hsl, lerp, rnd } from "./helpers";

// 93 — seasonal pan: camera pans across a panorama whose season changes across its width.
const seasonalpan: DrawFn = (ctx, t, w, h, D) => {
  const pan = (t / D) * w * 3; // panorama is 4× wide
  const season = (x: number) => (((x / (w * 4)) % 1) + 1) % 1; // 0..1 across panorama
  const palette = (s: number) => {
    const seg = s * 4, i = Math.floor(seg) % 4, f = seg - Math.floor(seg);
    const P = [[105, 40, 70], [110, 45, 35], [30, 75, 48], [210, 15, 92]]; // spring, summer, autumn, winter (h,s,l of foliage)
    const A = P[i], B = P[(i + 1) % 4];
    return [lerp(A[0], B[0] + (i === 3 ? 0 : 0), f), lerp(A[1], B[1], f), lerp(A[2], B[2], f)];
  };
  for (let x = 0; x < w; x += 4) {
    const s = season(x + pan);
    const [hh, ss, ll] = palette(s);
    const sky = hsl(lerp(205, 215, s), 50, lerp(72, 82, s));
    ctx.fillStyle = sky;
    ctx.fillRect(x, 0, 4, h * 0.7);
    ctx.fillStyle = s > 0.75 ? "#eef2f5" : hsl(hh, ss * 0.8, ll * 0.7);
    const gy = h * 0.7 + Math.sin((x + pan) * 0.01) * h * 0.03;
    ctx.fillRect(x, gy, 4, h - gy);
  }
  for (let i = 0; i < 40; i++) {
    const wx = i * w * 0.12 + 20;
    const x = wx - pan;
    if (x < -40 || x > w + 40) continue;
    const s = season(wx);
    const [hh, ss, ll] = palette(s);
    const gy = h * 0.7 + Math.sin(wx * 0.01) * h * 0.03;
    ctx.fillStyle = "#4a3426";
    ctx.fillRect(x - 2, gy - h * 0.12, 4, h * 0.12);
    circle(ctx, x, gy - h * 0.17, h * (0.07 + rnd(i) * 0.03), s > 0.8 ? "rgba(240,244,248,0.9)" : hsl(hh, ss, ll));
  }
  ctx.fillStyle = "rgba(11,13,18,0.6)";
  ctx.fillRect(0, h * 0.9, w, h * 0.1);
  ["SPRING", "SUMMER", "AUTUMN", "WINTER"].forEach((n, i) => {
    const x = i * w - pan + w / 2;
    if (x > -50 && x < w + 50) {
      ctx.font = `700 ${h * 0.045}px ui-sans-serif, system-ui`;
      ctx.fillStyle = "#C0C8D2";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n, x, h * 0.95);
    }
  });
};

// 97 — ocean wave: swell lines roll in, break into foam and wash up the beach.
const oceanwave: DrawFn = (ctx, t, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  g.addColorStop(0, "#7fb2d8");
  g.addColorStop(1, "#dfe9ee");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.45);
  // sea
  const sea = ctx.createLinearGradient(0, h * 0.45, 0, h);
  sea.addColorStop(0, "#1f5d80");
  sea.addColorStop(1, "#2f86a0");
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.45, w, h * 0.55);
  // beach
  const period = 3.2, k = (t % period) / period;
  const wash = Math.sin(k * Math.PI);
  const beachY = h * 0.8 - wash * h * 0.06;
  ctx.fillStyle = "#e3cf9f";
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.8 + Math.sin(x * 0.02) * 4);
  ctx.lineTo(w, h);
  ctx.fill();
  // wet sand + wash
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.8);
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, beachY + Math.sin(x * 0.03 + t) * 4);
  ctx.lineTo(w, h * 0.8);
  ctx.fill();
  // swell lines moving toward shore, perspective
  for (let i = 0; i < 6; i++) {
    const p = ((t / period + i / 6) % 1);
    const y = lerp(h * 0.47, h * 0.79, p * p);
    const amp = lerp(1, 10, p);
    ctx.strokeStyle = `rgba(255,255,255,${0.15 + p * 0.6})`;
    ctx.lineWidth = lerp(1, 4, p);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) ctx.lineTo(x, y + Math.sin(x * 0.03 + i * 2 + t * 1.5) * amp * 0.3);
    ctx.stroke();
    if (p > 0.82) {
      for (let f = 0; f < 18; f++) circle(ctx, rnd(f + i * 30) * w, y - rnd(f + 5) * h * 0.03 * (1 - p) * 6, 2 + rnd(f) * 3, "rgba(255,255,255,0.6)");
    }
  }
  void TAU;
};

export const environment2d: Record<string, DrawFn> = { seasonalpan, oceanwave };
