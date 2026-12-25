import {
  DAY, DrawFn, GOLD, NIGHT, TAU, bg, circle, clamp, easeInOut, glow, hsl, hud, inv, lerp, lerpPlate, pingPong, plate, polyPath, rnd, shapePoints, smooth,
} from "./helpers";
import { drawFace } from "./portrait";

const N = 120;

// 41 — morph into: circle → star → heart, vertex-interpolated with colour blend.
const morphinto: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const r = h * 0.3;
  const shapes = [shapePoints("circle", N, r), shapePoints("star", N, r), shapePoints("heart", N, r * 1.05)];
  const hues = [200, 42, 350];
  const seg = (t / D) * 3;
  const i = Math.floor(seg) % 3, j = (i + 1) % 3;
  const k = easeInOut(smooth(0.45, 1, seg - Math.floor(seg)));
  const pts = shapes[i].map(([x, y], n) => [lerp(x, shapes[j][n][0], k), lerp(y, shapes[j][n][1], k)] as [number, number]);
  polyPath(ctx, pts, w / 2, h / 2);
  ctx.fillStyle = hsl(lerp(hues[i], hues[j] + (j === 0 ? 360 : 0) * 0, k), 60, 58);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.stroke();
};

// 42 — materialize: scattered particles converge into a solid house icon.
const houseTarget = (i: number, w: number, h: number): [number, number] => {
  const u = rnd(i * 3 + 1), v = rnd(i * 7 + 2);
  const cx = w / 2, by = h * 0.78, bw = h * 0.5, bh = h * 0.3;
  if (i % 3 === 0) {
    // roof triangle (uniform barycentric sample)
    let a = u, b = v;
    if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const Lx = cx - bw * 0.6, Ly = by - bh;
    return [Lx + a * bw * 1.2 + b * bw * 0.6, Ly - b * h * 0.22];
  }
  return [cx - bw / 2 + u * bw, by - v * bh];
};
const drawHouse = (ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number) => {
  const cx = w / 2, by = h * 0.78, bw = h * 0.5, bh = h * 0.3;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#d9cdb4";
  ctx.fillRect(cx - bw / 2, by - bh, bw, bh);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.6, by - bh);
  ctx.lineTo(cx, by - bh - h * 0.22);
  ctx.lineTo(cx + bw * 0.6, by - bh);
  ctx.fill();
  ctx.fillStyle = "#3a4152";
  ctx.fillRect(cx - bw * 0.08, by - bh * 0.55, bw * 0.16, bh * 0.55);
  ctx.globalAlpha = 1;
};
const materialize: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const k = easeInOut(inv(0.5, D * 0.6, t));
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 260; i++) {
    const [tx, ty] = houseTarget(i, w, h);
    const sx = rnd(i + 900) * w, sy = rnd(i + 1300) * h;
    const kk = clamp(k * 1.25 - rnd(i + 5) * 0.25);
    const x = lerp(sx, tx, kk), y = lerp(sy, ty, kk);
    circle(ctx, x, y, 1.6, `rgba(197,164,109,${0.4 + kk * 0.5})`);
  }
  ctx.globalCompositeOperation = "source-over";
  drawHouse(ctx, w, h, smooth(D * 0.55, D * 0.75, t));
  if (t > D * 0.55 && t < D * 0.75) glow(ctx, w / 2, h * 0.6, h * 0.5, "rgba(255,230,180,0.5)", Math.sin(inv(D * 0.55, D * 0.75, t) * Math.PI));
};

// 43 — dissolve away: solid shape breaks into particles from left to right; they drift up-right.
const dissolveaway: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const front = lerp(-0.1, 1.15, easeInOut(inv(1, D * 0.8, t)));
  const cx = w / 2, by = h * 0.78, bw = h * 0.5;
  const minX = cx - bw * 0.6, span = bw * 1.2;
  // draw remaining solid part clipped to right of front
  ctx.save();
  ctx.beginPath();
  ctx.rect(minX + front * span, 0, w, h);
  ctx.clip();
  drawHouse(ctx, w, h, 1);
  ctx.restore();
  for (let i = 0; i < 320; i++) {
    const [tx, ty] = houseTarget(i, w, h);
    const fx = (tx - minX) / span;
    const age = (front - fx) * D * 0.6;
    if (age <= 0) continue;
    const x = tx + age * w * 0.08 + Math.sin(age * 3 + i) * h * 0.02, y = ty - age * h * 0.08 - age * age * h * 0.01;
    circle(ctx, x, y, 1.5 * (1 - clamp(age / 3)) + 0.3, `rgba(217,205,180,${clamp(1 - age / 3)})`);
  }
};

// 44 — shape shift: triangle → square → pentagon → hexagon → circle, rotating.
const shapeshift: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const seq: [number, string][] = [[3, "TRI"], [4, "SQUARE"], [5, "PENTA"], [6, "HEXA"], [64, "CIRCLE"]];
  const seg = (t / D) * seq.length;
  const i = Math.floor(seg) % seq.length, j = (i + 1) % seq.length;
  const k = easeInOut(smooth(0.5, 1, seg - Math.floor(seg)));
  const r = h * 0.3;
  const A = shapePoints("ngon", N, r, seq[i][0]), B = shapePoints("ngon", N, r, seq[j][0]);
  const pts = A.map(([x, y], n) => [lerp(x, B[n][0], k), lerp(y, B[n][1], k)] as [number, number]);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(t * 0.4);
  polyPath(ctx, pts, 0, 0);
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "rgba(197,164,109,0.12)";
  ctx.fill();
  hud(ctx, k < 0.5 ? seq[i][1] : seq[j][1], w, h);
};

// 45 — color shift: product keeps form and shading while hue cycles.
const colorshift: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#1a1e27", "#0d0f14");
  const hue = (t / D) * 360 + 200;
  const cx = w / 2, top = h * 0.16, bot = h * 0.86, bw = h * 0.26;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(cx, bot, bw * 0.7, h * 0.03, 0, 0, TAU);
  ctx.fill();
  const g = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
  g.addColorStop(0, hsl(hue, 55, 28));
  g.addColorStop(0.35, hsl(hue, 65, 58));
  g.addColorStop(0.55, hsl(hue, 70, 72));
  g.addColorStop(1, hsl(hue, 55, 24));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, top + h * 0.12, bw, bot - top - h * 0.12, 14);
  ctx.fill();
  ctx.fillStyle = "#d8d8d8";
  ctx.fillRect(cx - bw * 0.18, top, bw * 0.36, h * 0.13);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(cx - bw * 0.3, h * 0.5, bw * 0.6, h * 0.12);
  // swatches
  for (let i = 0; i < 6; i++) circle(ctx, w * 0.08, h * (0.2 + i * 0.12), h * 0.03, hsl(hue + i * 60, 60, 55), Math.abs(((hue - 200) % 360) - i * 60) < 30 ? "#fff" : undefined, 2);
};

// 46 — age morph: face ages young → old → young.
const agemorph: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#232a38", "#141821");
  const age = pingPong(t / D, 0.25);
  drawFace(ctx, w, h, { age, smile: 0.3, blink: Math.max(0, 1 - Math.abs(t - 1.5) / 0.09), t });
  hud(ctx, `AGE ${Math.round(lerp(22, 78, age))}`, w, h);
};

// 47 — night to day: stars & lit windows fade as sky brightens and sun appears.
const nighttoday: DrawFn = (ctx, t, w, h, D) => {
  const k = smooth(0.15, 0.75, t / D);
  const sunY = lerp(h * 0.75, h * 0.2, k);
  plate(ctx, w, h, { ...lerpPlate(NIGHT, DAY, k), windows: 1 - smooth(0.3, 0.6, t / D), windowSeedThreshold: true, sun: k > 0.2 ? { x: w * 0.8, y: sunY, r: h * 0.045, color: "#fff2c8" } : null });
  for (let i = 0; i < 50; i++) circle(ctx, rnd(i) * w, rnd(i + 8) * h * 0.55, 1, `rgba(255,255,255,${(1 - k * 1.6) * (0.5 + 0.5 * Math.sin(t * 3 + i))})`);
  circle(ctx, w * 0.2, lerp(h * 0.15, h * 0.7, k), h * 0.035, `rgba(230,235,255,${1 - k})`);
};

// 48 — season morph: tree through spring, summer, autumn, winter.
const seasonmorph: DrawFn = (ctx, t, w, h, D) => {
  const seasons = [
    { sky: "#bcd6ec", ground: "#7fae5f", leaf: [330, 70, 82], name: "SPRING" },
    { sky: "#8ec0e8", ground: "#4f8a3c", leaf: [110, 45, 38], name: "SUMMER" },
    { sky: "#d8c3a0", ground: "#8a7a4a", leaf: [28, 80, 50], name: "AUTUMN" },
    { sky: "#c8d0da", ground: "#eef2f5", leaf: [0, 0, 100], name: "WINTER" },
  ];
  const seg = (t / D) * 4;
  const i = Math.floor(seg) % 4, j = (i + 1) % 4, k = smooth(0.6, 1, seg - Math.floor(seg));
  const A = seasons[i], B = seasons[j];
  ctx.fillStyle = A.sky;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = k;
  ctx.fillStyle = B.sky;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const gy = h * 0.78;
  ctx.fillStyle = A.ground;
  ctx.fillRect(0, gy, w, h - gy);
  ctx.globalAlpha = k;
  ctx.fillStyle = B.ground;
  ctx.fillRect(0, gy, w, h - gy);
  ctx.globalAlpha = 1;
  // trunk & branches
  ctx.strokeStyle = "#4a3426";
  ctx.lineCap = "round";
  const branch = (x: number, y: number, a: number, len: number, d: number) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    ctx.lineWidth = d * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (d > 1) { branch(x2, y2, a - 0.45, len * 0.72, d - 1); branch(x2, y2, a + 0.4, len * 0.72, d - 1); }
  };
  branch(w / 2, gy, -Math.PI / 2, h * 0.22, 5);
  // leaves
  const isWinter = (n: number) => n === 3;
  const leafAmt = (n: number) => (isWinter(n) ? 0 : n === 2 ? 0.75 : n === 0 ? 0.6 : 1);
  const amt = lerp(leafAmt(i), leafAmt(j), k);
  const lc = A.leaf.map((v, n) => lerp(v, B.leaf[n], k));
  for (let n = 0; n < 90; n++) {
    if (rnd(n + 3) > amt) continue;
    const a = rnd(n) * TAU, rr = Math.sqrt(rnd(n + 50)) * h * 0.24;
    circle(ctx, w / 2 + Math.cos(a) * rr * 1.3, h * 0.33 + Math.sin(a) * rr * 0.8, h * 0.022, hsl(lc[0], lc[1], lc[2], 0.9));
  }
  // falling leaves in autumn / snow in winter
  const fall = i === 2 ? 1 - k : i === 3 ? 0 : j === 2 ? k : 0;
  const snow = i === 3 ? 1 - k * 0.5 : j === 3 ? k : 0;
  for (let n = 0; n < 30; n++) {
    const y = (rnd(n) * h + t * h * 0.15) % gy;
    if (fall > 0) circle(ctx, rnd(n + 7) * w + Math.sin(t * 2 + n) * 10, y, h * 0.012, hsl(28, 80, 50, fall));
    if (snow > 0) circle(ctx, rnd(n + 17) * w + Math.sin(t + n) * 6, (rnd(n + 9) * h + t * h * 0.1) % h, 1.8, `rgba(255,255,255,${snow})`);
  }
  hud(ctx, k > 0.5 ? B.name : A.name, w, h);
};

// 49 — sketch to real: lines draw on, then colour and shading wipe in.
const sketchtoreal: DrawFn = (ctx, t, w, h, D) => {
  const draw = smooth(0.3, D * 0.45, t), fill = smooth(D * 0.45, D * 0.8, t);
  ctx.fillStyle = "#f2efe8";
  ctx.fillRect(0, 0, w, h);
  // colour layer revealed by a diagonal wipe
  ctx.save();
  ctx.beginPath();
  const wx = lerp(-w * 0.3, w * 1.3, fill);
  ctx.moveTo(0, 0);
  ctx.lineTo(wx, 0);
  ctx.lineTo(wx - w * 0.3, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.clip();
  plate(ctx, w, h, { ...DAY, sun: { x: w * 0.82, y: h * 0.18, r: h * 0.04, color: "#fff4d0" }, shadowLen: -0.4 });
  ctx.restore();
  // sketch lines
  const lines: [number, number, number, number][] = [
    [0.31, 0.46, 0.566, 0.46], [0.31, 0.46, 0.31, 0.56], [0.566, 0.46, 0.566, 0.56], [0.36, 0.56, 0.68, 0.56], [0.36, 0.56, 0.36, 0.66], [0.68, 0.56, 0.68, 0.66],
    [0.36, 0.66, 0.68, 0.66], [0, 0.66, 1, 0.66], [0, 0.86, 1, 0.86], [0.05, 0.62, 0.3, 0.6], [0.7, 0.6, 0.98, 0.62],
  ];
  ctx.strokeStyle = `rgba(40,40,48,${1 - fill * 0.7})`;
  ctx.lineWidth = 1.4;
  lines.forEach(([x1, y1, x2, y2], i) => {
    const k = clamp(draw * lines.length - i);
    if (k <= 0) return;
    ctx.beginPath();
    ctx.moveTo(x1 * w + (rnd(i) - 0.5) * 2, y1 * h);
    ctx.lineTo(lerp(x1, x2, k) * w, lerp(y1, y2, k) * h);
    ctx.stroke();
  });
  // hatching
  if (draw > 0.6) {
    ctx.strokeStyle = `rgba(40,40,48,${0.3 * (1 - fill)})`;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.36 + i * 0.026), h * 0.66);
      ctx.lineTo(w * (0.36 + i * 0.026 + 0.02), h * 0.56);
      ctx.stroke();
    }
  }
};

// 50 — black & white to colour: colour blooms outward from the center.
const blackwhitetocolor: DrawFn = (ctx, t, w, h, D) => {
  plate(ctx, w, h, { ...DAY, sun: { x: w * 0.8, y: h * 0.2, r: h * 0.04, color: "#ffe9b0" }, windows: 0.3 });
  const r = easeInOut(inv(1, D * 0.75, t)) * Math.hypot(w, h) * 0.6;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.arc(w / 2, h / 2, Math.max(0.1, r), 0, TAU, true);
  ctx.clip("evenodd");
  ctx.globalCompositeOperation = "saturation";
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.globalCompositeOperation = "source-over";
};

export const transform: Record<string, DrawFn> = {
  morphinto, materialize, dissolveaway, shapeshift, colorshift, agemorph, nighttoday, seasonmorph, sketchtoreal, blackwhitetocolor,
};
