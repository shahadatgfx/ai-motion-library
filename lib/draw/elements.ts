import { DrawFn, TAU, bg, boltPoints, circle, clamp, glow, inv, lerp, noise1, plate, rnd, smooth } from "./helpers";

// 51 — fire ignite: a spark lands on logs, then flame particles grow.
const fireignite: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#0f0c0a", "#050404");
  const base = h * 0.8, cx = w / 2;
  ctx.fillStyle = "#3a2618";
  ctx.save();
  ctx.translate(cx, base);
  ctx.rotate(0.25); ctx.fillRect(-h * 0.22, -h * 0.03, h * 0.44, h * 0.06);
  ctx.rotate(-0.5); ctx.fillRect(-h * 0.22, -h * 0.03, h * 0.44, h * 0.06);
  ctx.restore();
  const ign = 1.0;
  if (t < ign) {
    const y = lerp(h * 0.2, base - h * 0.03, (t / ign) ** 2);
    glow(ctx, cx + 4, y, h * 0.05, "rgba(255,200,120,1)");
    circle(ctx, cx + 4, y, 2, "#fff");
    return;
  }
  const grow = smooth(ign, ign + 2.5, t) * (1 - smooth(D - 0.6, D, t) * 0.8);
  glow(ctx, cx, base - h * 0.1, h * 0.6 * grow, "rgba(255,140,40,0.35)");
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) {
    const life = 0.9 + rnd(i) * 0.6;
    const age = ((t + rnd(i + 3) * life) % life) / life;
    const spread = h * 0.12 * grow * (1 - age);
    const x = cx + (rnd(i + 7) - 0.5) * spread * 2 + noise1(t * 3 + i) * h * 0.02 * age;
    const y = base - h * 0.02 - age * h * 0.42 * grow;
    const r = h * 0.05 * (1 - age) * (0.4 + grow * 0.6);
    const col = age < 0.3 ? "rgba(255,240,180,0.55)" : age < 0.6 ? "rgba(255,150,40,0.45)" : "rgba(200,60,20,0.3)";
    glow(ctx, x, y, r * 2.2, col);
  }
  ctx.globalCompositeOperation = "source-over";
};

// 52 — water splash: a stone drops in; crown sheet and droplets; ripples spread.
const watersplash: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#16263a", "#0b1420");
  const wy = h * 0.62, cx = w / 2;
  const g = ctx.createLinearGradient(0, wy, 0, h);
  g.addColorStop(0, "#2d6e9a");
  g.addColorStop(1, "#0d2a40");
  ctx.fillStyle = g;
  ctx.fillRect(0, wy, w, h - wy);
  const hit = 1.2;
  const cyc = t % D;
  if (cyc < hit) {
    const y = lerp(-h * 0.1, wy, (cyc / hit) ** 2);
    circle(ctx, cx, y, h * 0.05, "#7a7f88");
    return;
  }
  const k = cyc - hit;
  // crown
  const ch = h * 0.22 * Math.sin(clamp(k / 1.2) * Math.PI);
  if (ch > 1) {
    ctx.fillStyle = "rgba(170,220,255,0.55)";
    ctx.beginPath();
    ctx.moveTo(cx - h * 0.18 - k * h * 0.06, wy);
    for (let i = 0; i <= 8; i++) {
      const x = cx - h * 0.16 - k * h * 0.05 + (i / 8) * (h * 0.32 + k * h * 0.1);
      ctx.lineTo(x, wy - ch * (i % 2 ? 1 : 0.75));
    }
    ctx.lineTo(cx + h * 0.18 + k * h * 0.06, wy);
    ctx.fill();
  }
  for (let i = 0; i < 26; i++) {
    const a = Math.PI + 0.25 + rnd(i) * (Math.PI - 0.5);
    const v = h * (0.6 + rnd(i + 3) * 0.7);
    const x = cx + Math.cos(a) * v * k * 0.7;
    const y = wy + Math.sin(a) * v * k + 0.5 * h * 2.6 * k * k;
    if (y < wy) circle(ctx, x, y, h * 0.01 * (0.6 + rnd(i + 9)), "rgba(200,235,255,0.9)");
  }
  for (let r = 0; r < 4; r++) {
    const rr = (k - r * 0.35) * w * 0.22;
    if (rr <= 0) continue;
    ctx.strokeStyle = `rgba(190,230,255,${clamp(0.6 - rr / (w * 0.6))})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, wy + 3, rr, rr * 0.15, 0, 0, TAU);
    ctx.stroke();
  }
};

// 53 — smoke swirl: rising, curling, expanding puffs.
const smokeswirl: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#121418", "#07080a");
  const sx = w / 2, sy = h * 0.88;
  ctx.fillStyle = "#2a2a2e";
  ctx.fillRect(sx - 4, sy, 8, h * 0.12);
  glow(ctx, sx, sy, 8, "rgba(255,120,40,0.9)");
  for (let i = 0; i < 70; i++) {
    const life = 4;
    const age = ((t + (i / 70) * life) % life) / life;
    const y = sy - age * h * 0.9;
    const curl = Math.sin(age * 6 + i * 0.2 + t * 0.6) * age * w * 0.12 + noise1(age * 4 + i) * w * 0.03;
    const x = sx + curl + age * w * 0.05;
    glow(ctx, x, y, h * (0.03 + age * 0.16), "rgba(200,205,215,0.4)", 0.35 * (1 - age) * smooth(0, 0.05, age));
  }
};

// 54 — ice form: frost fractals spread across a glass pane from the corners.
const iceform: DrawFn = (ctx, t, w, h, D) => {
  const k = smooth(0.3, D * 0.8, t);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#20354a");
  g.addColorStop(1, "#0f1c2a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = `rgba(200,230,255,${k * 0.18})`;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(220,240,255,0.75)";
  ctx.lineCap = "round";
  let seed = 0;
  const grow = (x: number, y: number, a: number, len: number, d: number, born: number) => {
    seed++;
    const local = clamp((k - born) / 0.25);
    if (local <= 0) return;
    const L = len * local;
    const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
    ctx.lineWidth = Math.max(0.5, d * 0.5);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (d > 0 && local > 0.5) {
      const s = seed;
      grow(x2, y2, a + 0.6 + rnd(s) * 0.3, len * 0.62, d - 1, born + 0.1);
      grow(x2, y2, a - 0.6 - rnd(s + 1) * 0.3, len * 0.62, d - 1, born + 0.1);
      grow(x2, y2, a + (rnd(s + 2) - 0.5) * 0.3, len * 0.75, d - 1, born + 0.08);
    }
  };
  grow(0, h, -Math.PI / 4, h * 0.28, 4, 0);
  grow(w, 0, (Math.PI * 3) / 4, h * 0.28, 4, 0.12);
  grow(w, h, (-Math.PI * 3) / 4, h * 0.22, 4, 0.25);
  grow(0, 0, Math.PI / 4, h * 0.2, 3, 0.35);
};

// 55 — sand shift: grains pour and a dune pile grows and slides.
const sandshift: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#e9c58f", "#c9955a");
  const k = smooth(0, D * 0.9, t);
  const ground = h * 0.86, cx = w * 0.5;
  const pileH = h * 0.12 + k * h * 0.32, pileW = w * 0.18 + k * w * 0.22;
  ctx.fillStyle = "#b37a3e";
  ctx.beginPath();
  ctx.moveTo(cx - pileW, ground);
  ctx.quadraticCurveTo(cx - pileW * 0.3, ground - pileH * 1.05, cx, ground - pileH);
  ctx.quadraticCurveTo(cx + pileW * 0.3, ground - pileH * 1.05, cx + pileW, ground);
  ctx.fill();
  ctx.fillStyle = "#a06a34";
  ctx.fillRect(0, ground, w, h - ground);
  // ripples
  ctx.strokeStyle = "rgba(255,230,190,0.35)";
  for (let i = 0; i < 6; i++) {
    const y = ground + 6 + i * 6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.05 + i + t) * 2);
    ctx.stroke();
  }
  // falling stream
  for (let i = 0; i < 160; i++) {
    const y = (rnd(i) * (ground - pileH) + t * h * 0.9) % (ground - pileH);
    circle(ctx, cx + (rnd(i + 3) - 0.5) * 6, y, 1, "#7a5228");
  }
  // sliding grains on the slopes
  for (let i = 0; i < 60; i++) {
    const side = i % 2 ? 1 : -1;
    const age = ((t * 0.8 + rnd(i)) % 1);
    const x = cx + side * age * pileW;
    const y = ground - pileH * (1 - age) ** 1.7;
    circle(ctx, x, y - 1, 1.1, "#8a5c2c");
  }
};

// 56 — spark burst: sparks explode outward and arc down with gravity.
const sparkburst: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#0d0e12", "#050507");
  ctx.globalCompositeOperation = "lighter";
  const period = 2.4;
  for (let b = 0; b < 2; b++) {
    const bt = (t + b * period * 0.5) % period;
    const bx = w * (0.35 + b * 0.3), by = h * (0.4 + b * 0.08);
    if (bt < 0.15) glow(ctx, bx, by, h * 0.3, "rgba(255,220,150,0.9)", 1 - bt / 0.15);
    for (let i = 0; i < 50; i++) {
      const a = rnd(i + b * 100) * TAU, v = h * (0.4 + rnd(i + 7) * 0.8);
      const life = 1.2 + rnd(i + 11) * 0.8;
      if (bt > life) continue;
      const fade = 1 - bt / life;
      const x = bx + Math.cos(a) * v * bt, y = by + Math.sin(a) * v * bt + 0.5 * h * 1.4 * bt * bt;
      const px = bx + Math.cos(a) * v * (bt - 0.05), py = by + Math.sin(a) * v * (bt - 0.05) + 0.5 * h * 1.4 * (bt - 0.05) ** 2;
      ctx.strokeStyle = `rgba(255,${180 + rnd(i) * 60},90,${fade})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "source-over";
};

// 57 — lightning flash: storm plate; bolt strikes and the scene flashes bright.
const lightningflash: DrawFn = (ctx, t, w, h) => {
  const strikes = [1.6, 1.78, 5.2];
  const flash = Math.max(0, ...strikes.map((s) => (t >= s ? Math.max(0, 1 - (t - s) / 0.35) : 0)));
  plate(ctx, w, h, {
    skyTop: [24 + flash * 180, 28 + flash * 180, 44 + flash * 190], skyBottom: [50 + flash * 160, 54 + flash * 160, 72 + flash * 170],
    ground: [26 + flash * 60, 32 + flash * 60, 30 + flash * 60], building: [70 + flash * 120, 72 + flash * 120, 80 + flash * 120], windows: 0.3,
  });
  strikes.forEach((s, n) => {
    if (t >= s && t < s + 0.2) {
      const pts = boltPoints(w * (0.3 + n * 0.25), 0, w * (0.45 + n * 0.12), h * 0.62, n * 31 + 7);
      ctx.strokeStyle = "rgba(220,230,255,0.95)";
      ctx.shadowColor = "rgba(160,180,255,1)";
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  });
};

// 59 — bubble rise: wobbling bubbles rise and grow through liquid, popping at the surface.
const bubblerise: DrawFn = (ctx, t, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1f6f8a");
  g.addColorStop(1, "#0a2a3a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const surf = h * 0.1;
  ctx.fillStyle = "rgba(200,240,255,0.25)";
  ctx.fillRect(0, surf - 2, w, 3);
  for (let i = 0; i < 40; i++) {
    const sp = h * (0.15 + rnd(i) * 0.15);
    const life = (h - surf) / sp;
    const age = ((t + rnd(i + 4) * life) % life);
    const y = h - age * sp;
    const r = (2 + rnd(i + 8) * 6) * (1 + (age / life) * 0.6);
    const x = rnd(i + 12) * w + Math.sin(age * 4 + i) * 6;
    if (y < surf + r) { circle(ctx, x, surf, r * 1.4, undefined, "rgba(255,255,255,0.35)"); continue; }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + Math.sin(age * 9 + i) * 0.08, 1 - Math.sin(age * 9 + i) * 0.08);
    circle(ctx, 0, 0, r, "rgba(200,240,255,0.12)", "rgba(220,250,255,0.7)", 1);
    circle(ctx, -r * 0.35, -r * 0.35, r * 0.25, "rgba(255,255,255,0.8)");
    ctx.restore();
  }
};

// 60 — crystal grow: faceted spikes grow outward from a centre with stagger.
const crystalgrow: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#120f1c", "#07060c");
  const cx = w / 2, cy = h * 0.82;
  const k = smooth(0.2, D * 0.75, t);
  glow(ctx, cx, cy - h * 0.2, h * 0.6 * k, "rgba(170,120,255,0.3)");
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.28 + (rnd(i) - 0.5) * 0.15;
    const L = h * (0.25 + rnd(i + 3) * 0.4) * clamp(k * 1.6 - rnd(i + 7) * 0.6);
    if (L <= 0) continue;
    const bw = h * (0.035 + rnd(i + 5) * 0.03);
    const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L;
    const nx = Math.cos(a + Math.PI / 2) * bw, ny = Math.sin(a + Math.PI / 2) * bw;
    const mx = cx + Math.cos(a) * L * 0.8, my = cy + Math.sin(a) * L * 0.8;
    ctx.fillStyle = `hsla(${265 + i * 6},70%,${55 + rnd(i) * 15}%,0.9)`;
    ctx.beginPath();
    ctx.moveTo(cx - nx, cy - ny); ctx.lineTo(mx - nx, my - ny); ctx.lineTo(tx, ty); ctx.lineTo(mx, my); ctx.lineTo(cx, cy);
    ctx.fill();
    ctx.fillStyle = `hsla(${280 + i * 6},80%,${75 + rnd(i) * 10}%,0.9)`;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.lineTo(tx, ty); ctx.lineTo(mx + nx, my + ny); ctx.lineTo(cx + nx, cy + ny);
    ctx.fill();
  }
  ctx.fillStyle = "#2a2338";
  ctx.fillRect(0, cy, w, h - cy);
  void inv;
};

export const elements: Record<string, DrawFn> = {
  fireignite, watersplash, smokeswirl, iceform, sandshift, sparkburst, lightningflash, bubblerise, crystalgrow,
};
