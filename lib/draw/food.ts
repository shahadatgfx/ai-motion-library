import { DrawFn, TAU, bg, circle, clamp, easeInOut, easeOut, glow, inv, lerp, noise1, rnd, smooth, GOLD, hud } from "./helpers";

const table = (ctx: CanvasRenderingContext2D, w: number, h: number, y: number) => {
  bg(ctx, w, h, "#2a211b", "#140f0c");
  ctx.fillStyle = "#3d2d22";
  ctx.fillRect(0, y, w, h - y);
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let i = 0; i < 5; i++) ctx.fillRect(0, y + i * 7, w, 1);
};

// 81 — pour: tilted bottle, glossy stream, glass fills with foam.
const pourmotion: DrawFn = (ctx, t, w, h, D) => {
  const ty = h * 0.86;
  table(ctx, w, h, ty);
  const tilt = easeInOut(inv(0.2, 1, t)) * (1 - easeInOut(inv(D - 1.2, D - 0.6, t)));
  const pouring = tilt > 0.85;
  const fill = clamp(smooth(1, D - 1.2, t));
  const gx = w * 0.42, gw = h * 0.22, gh = h * 0.42, gTop = ty - gh;
  // bottle
  ctx.save();
  ctx.translate(w * 0.68, h * 0.28);
  ctx.rotate(-0.3 - tilt * 1.6);
  ctx.fillStyle = "#3b6b3a";
  ctx.fillRect(-h * 0.06, -h * 0.05, h * 0.12, h * 0.3);
  ctx.fillRect(-h * 0.025, -h * 0.15, h * 0.05, h * 0.11);
  ctx.fillStyle = "#e9dcc0";
  ctx.fillRect(-h * 0.06, h * 0.06, h * 0.12, h * 0.08);
  ctx.restore();
  const rot = -0.3 - tilt * 1.6;
  const mouthX = w * 0.68 + h * 0.15 * Math.sin(rot), mouthY = h * 0.28 - h * 0.15 * Math.cos(rot);
  const level = ty - 4 - fill * gh * 0.8;
  if (pouring) {
    ctx.strokeStyle = "rgba(220,150,60,0.9)";
    ctx.lineWidth = h * 0.02;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY);
    ctx.quadraticCurveTo(gx + gw * 0.3, mouthY, gx + gw * 0.15 + Math.sin(t * 20) * 1, level);
    ctx.stroke();
  }
  // liquid
  ctx.fillStyle = "rgba(230,150,50,0.9)";
  ctx.fillRect(gx - gw / 2 + 3, level, gw - 6, ty - 4 - level);
  ctx.fillStyle = "rgba(255,245,220,0.9)";
  ctx.fillRect(gx - gw / 2 + 3, level - h * 0.025 * fill, gw - 6, h * 0.025 * fill);
  for (let i = 0; i < 10; i++) circle(ctx, gx - gw / 2 + 8 + rnd(i) * (gw - 16), ty - 6 - ((t * 30 * (1 + rnd(i)) + rnd(i) * 100) % Math.max(1, ty - level)), 1.2, "rgba(255,240,200,0.7)");
  // glass
  ctx.strokeStyle = "rgba(220,235,245,0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(gx - gw / 2, gTop, gw, gh);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(gx - gw / 2 + 4, gTop + 4, 5, gh - 8);
};

// 82 — drizzle: thin honey ribbon zigzags onto a pancake stack and pools.
const drizzledrop: DrawFn = (ctx, t, w, h, D) => {
  const ty = h * 0.88;
  table(ctx, w, h, ty);
  const cx = w / 2;
  ctx.fillStyle = "#e8e4dc";
  ctx.beginPath();
  ctx.ellipse(cx, ty, h * 0.42, h * 0.06, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#d39a52" : "#c6853e";
    ctx.beginPath();
    ctx.ellipse(cx, ty - h * 0.04 - i * h * 0.06, h * 0.28, h * 0.06, 0, 0, TAU);
    ctx.fill();
  }
  const top = ty - h * 0.24;
  const pool = smooth(1, D - 0.5, t);
  ctx.fillStyle = "rgba(230,160,40,0.85)";
  ctx.beginPath();
  ctx.ellipse(cx, top, h * 0.12 + pool * h * 0.12, h * 0.03 + pool * h * 0.02, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const dl = pool * h * (0.05 + rnd(i) * 0.08);
    ctx.fillRect(cx + (i - 1.5) * h * 0.08, top, h * 0.025, dl);
    circle(ctx, cx + (i - 1.5) * h * 0.08 + h * 0.0125, top + dl, h * 0.0125, "rgba(230,160,40,0.85)");
  }
  // ribbon
  ctx.strokeStyle = "rgba(240,170,50,0.95)";
  ctx.lineWidth = h * 0.012;
  ctx.beginPath();
  const sway = Math.sin(t * 2.4) * h * 0.1;
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    ctx.lineTo(cx + sway * u * u + Math.sin(u * 8 + t * 4) * u * 3, lerp(0, top, u));
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(255,230,160,0.6)";
  ctx.fillRect(cx - 1, 0, 2, top * 0.6);
};

// 83 — steam rise: sinuous wisps rise from a hot bowl.
const steamrise: DrawFn = (ctx, t, w, h) => {
  const ty = h * 0.86;
  table(ctx, w, h, ty);
  const cx = w / 2;
  ctx.fillStyle = "#e9e4da";
  ctx.beginPath();
  ctx.moveTo(cx - h * 0.32, ty - h * 0.2);
  ctx.quadraticCurveTo(cx, ty + h * 0.12, cx + h * 0.32, ty - h * 0.2);
  ctx.fill();
  ctx.fillStyle = "#a8562e";
  ctx.beginPath();
  ctx.ellipse(cx, ty - h * 0.2, h * 0.32, h * 0.05, 0, 0, TAU);
  ctx.fill();
  for (let s = 0; s < 4; s++) {
    ctx.beginPath();
    const ox = cx + (s - 1.5) * h * 0.13;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const y = ty - h * 0.22 - u * h * 0.62;
      const x = ox + Math.sin(u * 5 - t * 1.8 + s * 2) * h * 0.04 * (0.4 + u) + noise1(u * 3 + t + s) * h * 0.02;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    const g = ctx.createLinearGradient(0, ty - h * 0.2, 0, ty - h * 0.85);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.25, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = h * 0.03;
    ctx.lineCap = "round";
    ctx.stroke();
  }
};

// 84 — sizzle: steak in a pan with popping oil droplets and heat shimmer.
const sizzleaction: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#1b1512", "#0b0807");
  const cx = w / 2, cy = h * 0.66;
  ctx.fillStyle = "#2a2a2c";
  ctx.beginPath();
  ctx.ellipse(cx, cy, h * 0.48, h * 0.17, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#1a1a1c";
  ctx.fillRect(cx + h * 0.45, cy - h * 0.02, w * 0.3, h * 0.04);
  ctx.fillStyle = "#6b3a22";
  ctx.beginPath();
  ctx.ellipse(cx, cy - h * 0.02, h * 0.26, h * 0.09, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#3a1d10";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * h * 0.08 - h * 0.04, cy - h * 0.08); ctx.lineTo(cx + i * h * 0.08 + h * 0.04, cy + h * 0.04); ctx.stroke(); }
  // oil bubbles
  for (let i = 0; i < 26; i++) {
    const a = rnd(i) * TAU, r = h * (0.28 + rnd(i + 1) * 0.15);
    const k = ((t * 3 + rnd(i + 2)) % 1);
    circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.33, 1 + k * 2.2, undefined, `rgba(255,220,140,${1 - k})`);
  }
  // popping droplets
  for (let i = 0; i < 14; i++) {
    const per = 0.7 + rnd(i) * 0.5;
    const k = ((t + rnd(i + 5) * per) % per);
    const x0 = cx + (rnd(i + 8) - 0.5) * h * 0.7, vx = (rnd(i + 9) - 0.5) * h * 0.5, vy = -h * (0.7 + rnd(i + 10) * 0.6);
    circle(ctx, x0 + vx * k, cy + vy * k + 0.5 * h * 3 * k * k, 1.5, "rgba(255,230,150,0.9)");
  }
  // shimmer
  for (let s = 0; s < 3; s++) {
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = cx + (s - 1) * h * 0.2 + Math.sin(u * 10 - t * 6 + s) * 4;
      i ? ctx.lineTo(x, cy - h * 0.12 - u * h * 0.4) : ctx.moveTo(x, cy - h * 0.12);
    }
    ctx.stroke();
  }
};

// 85 — bite reveal: a bite is taken from a burger, revealing its layers.
const bitereveal: DrawFn = (ctx, t, w, h, D) => {
  const ty = h * 0.86;
  table(ctx, w, h, ty);
  const cx = w / 2;
  const bite = easeOut(inv(2, 2.4, t)) * (1 - smooth(D - 0.5, D, t));
  const layers: [string, number, number][] = [["#c98a3c", 0.08, 0.44], ["#5a8f3a", 0.03, 0.46], ["#d63b2f", 0.035, 0.42], ["#f2c94c", 0.025, 0.45], ["#5a3220", 0.07, 0.43], ["#c98a3c", 0.12, 0.44]];
  const bites = [-1, 0, 1].map((i) => [cx + h * 0.48, ty - h * 0.18 + i * h * 0.1] as const);
  ctx.save();
  if (bite > 0) {
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    bites.forEach(([bx, by]) => { ctx.moveTo(bx + h * 0.09 * bite, by); ctx.arc(bx, by, h * 0.09 * bite, 0, TAU, true); });
    ctx.clip("evenodd");
  }
  let y = ty - 4;
  layers.forEach(([c, th, wd]) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(cx - h * wd, y - h * th, h * wd * 2, h * th, th === 0.12 ? [h * 0.12, h * 0.12, 6, 6] : 4);
    ctx.fill();
    y -= h * th;
  });
  for (let i = 0; i < 8; i++) circle(ctx, cx + (rnd(i) - 0.5) * h * 0.6, y + h * 0.04 + rnd(i + 3) * h * 0.05, 2, "#f5ead0");
  ctx.restore();
  if (bite > 0) {
    const k = clamp((t - 2.1) / 1);
    for (let i = 0; i < 6; i++) circle(ctx, cx + h * 0.4 + rnd(i) * h * 0.15, lerp(ty - h * 0.2, ty + 2, k) - (1 - k) * rnd(i + 2) * h * 0.1, 1.6, "#d9a35c");
  }
};

// 86 — splash catch: strawberry drops into milk; splash freezes in high-speed detail.
const splashcatch: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#f3e8e4", "#e6d3cc");
  const sy = h * 0.66, cx = w / 2;
  ctx.fillStyle = "#fbf7f2";
  ctx.fillRect(0, sy, w, h - sy);
  const hit = 1.1;
  const freeze = t > hit + 0.25 && t < D - 1.2;
  const k = t < hit ? 0 : freeze ? 0.25 : Math.min(1.2, t - hit < 0.25 ? t - hit : 0.25 + (t - (D - 1.2)));
  const by = t < hit ? lerp(-h * 0.1, sy - h * 0.02, (t / hit) ** 2) : sy - h * 0.02 + k * h * 0.1;
  // strawberry
  ctx.fillStyle = "#d8283a";
  ctx.beginPath();
  ctx.moveTo(cx - h * 0.07, by - h * 0.06);
  ctx.quadraticCurveTo(cx, by + h * 0.14, cx + h * 0.07, by - h * 0.06);
  ctx.quadraticCurveTo(cx, by - h * 0.1, cx - h * 0.07, by - h * 0.06);
  ctx.fill();
  ctx.fillStyle = "#3f8f3a";
  ctx.fillRect(cx - h * 0.04, by - h * 0.09, h * 0.08, h * 0.02);
  if (t >= hit) {
    for (let i = 0; i < 22; i++) {
      const a = Math.PI + 0.2 + rnd(i) * (Math.PI - 0.4);
      const v = h * (0.8 + rnd(i + 2) * 0.8);
      const x = cx + Math.cos(a) * v * k * 0.7, y = sy + Math.sin(a) * v * k + h * 2.4 * k * k * 0.5;
      if (y < sy + 2) circle(ctx, x, y, h * (0.012 + rnd(i + 5) * 0.012), "#ffffff", "rgba(200,190,180,0.6)");
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(cx, sy, h * 0.18 + k * h * 0.2, h * 0.025, 0, Math.PI, TAU);
    ctx.fill();
  }
  hud(ctx, freeze ? "1000 FPS · FROZEN" : "1000 FPS", w, h);
};

// 87 — mix swirl: top-down bowl; two batters spiral and blend.
const mixswirl: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#2a211b", "#140f0c");
  const cx = w / 2, cy = h / 2, R = h * 0.4;
  circle(ctx, cx, cy, R + 6, "#d8d2c8");
  circle(ctx, cx, cy, R, "#f0e6d0");
  const blend = smooth(0, D * 0.9, t);
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const a = u * TAU * 2.2 + t * 1.6 + arm * Math.PI;
      const r = u * R * 0.95;
      i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx, cy);
    }
    ctx.strokeStyle = `rgba(110,60,30,${0.9 - blend * 0.6})`;
    ctx.lineWidth = h * (0.05 + blend * 0.05);
    ctx.lineCap = "round";
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(170,120,80,${blend * 0.6})`;
  circle(ctx, cx, cy, R, `rgba(170,120,80,${blend * 0.55})`);
  // whisk
  const wa = t * 3;
  ctx.strokeStyle = "#b8bcc4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(wa) * R * 0.4, cy + Math.sin(wa) * R * 0.4);
  ctx.lineTo(cx + Math.cos(wa) * R * 0.4 + w * 0.3, cy + Math.sin(wa) * R * 0.4 - h * 0.4);
  ctx.stroke();
  circle(ctx, cx + Math.cos(wa) * R * 0.4, cy + Math.sin(wa) * R * 0.4, h * 0.06, undefined, "#c8ccd4", 2);
};

// 88 — flip flame: pan tosses food in an arc as a flame flares up.
const flipflame: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#16110e", "#080605");
  const period = 2.6, k = (t % period) / period;
  const toss = Math.sin(clamp(inv(0.15, 0.65, k)) * Math.PI);
  const flare = Math.sin(clamp(inv(0.1, 0.55, k)) * Math.PI);
  const px = w * 0.48, py = h * 0.7;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 60; i++) {
    const age = ((t * 2 + rnd(i)) % 1);
    glow(ctx, px + (rnd(i + 3) - 0.5) * h * 0.5, py - age * h * 0.5 * flare, h * 0.08 * (1 - age) * flare + 1, age < 0.4 ? "rgba(255,220,140,0.6)" : "rgba(255,110,30,0.45)");
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-toss * 0.25);
  ctx.fillStyle = "#2b2b2e";
  ctx.beginPath();
  ctx.ellipse(0, 0, h * 0.3, h * 0.07, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(h * 0.28, -h * 0.02, w * 0.25, h * 0.035);
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    const x = px + (rnd(i) - 0.5) * h * 0.3 + toss * h * 0.05;
    const y = py - h * 0.03 - toss * h * (0.3 + rnd(i + 1) * 0.15);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(toss * (rnd(i + 2) - 0.5) * 6);
    ctx.fillStyle = i % 3 === 0 ? "#e04a2a" : i % 3 === 1 ? "#5fa33a" : "#e3b25a";
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
};

// 89 — garnish drop: herb leaves flutter down and land on the dish.
const garnishdrop: DrawFn = (ctx, t, w, h, D) => {
  const ty = h * 0.8;
  table(ctx, w, h, ty);
  const cx = w / 2;
  ctx.fillStyle = "#f2efe8";
  ctx.beginPath();
  ctx.ellipse(cx, ty, h * 0.45, h * 0.12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#c8643a";
  ctx.beginPath();
  ctx.ellipse(cx, ty - h * 0.03, h * 0.25, h * 0.07, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    const start = 0.4 + i * 0.35;
    const k = clamp((t - start) / 1.8);
    if (t < start) continue;
    const lx = cx + (rnd(i) - 0.5) * h * 0.4, ly = ty - h * 0.06 - rnd(i + 1) * h * 0.04;
    const x = lx + Math.sin(k * 9 + i) * h * 0.05 * (1 - k);
    const y = lerp(-h * 0.05, ly, easeOut(k) * 0.3 + k * 0.7);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(k * 7 + i) * (1 - k) * 1.5 + rnd(i) * 3);
    ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.cos(k * 8 + i)) * (1 - k) + k * 0.4);
    ctx.fillStyle = "#4f9a3a";
    ctx.beginPath();
    ctx.ellipse(0, 0, h * 0.03, h * 0.015, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  void D;
};

// 90 — packaging peel: foil wrapper corner peels back revealing a chocolate bar.
const packagingpeel: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#1d1a22", "#0e0c12");
  const k = easeInOut(inv(1, D * 0.65, t)) * (1 - smooth(D - 0.5, D, t));
  const x = w * 0.2, y = h * 0.28, bw = w * 0.6, bh = h * 0.44;
  // chocolate bar
  ctx.fillStyle = "#5a3322";
  ctx.fillRect(x, y, bw, bh);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    ctx.fillStyle = "#6b3e29";
    ctx.fillRect(x + 6 + i * (bw - 12) / 6, y + 6 + j * (bh - 12) / 3, (bw - 12) / 6 - 6, (bh - 12) / 3 - 6);
  }
  // wrapper: covers region right of peel line (diagonal)
  const p = k * (bw + bh) * 1.05;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + p, y);
  ctx.lineTo(x + bw + 2, y);
  ctx.lineTo(x + bw + 2, y + bh + 2);
  ctx.lineTo(x, y + bh + 2);
  ctx.lineTo(x, y + p);
  ctx.closePath();
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + bw, y + bh);
  g.addColorStop(0, "#7a1f2b");
  g.addColorStop(1, "#4a1018");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, bw, bh);
  ctx.fillStyle = GOLD;
  ctx.font = `800 ${h * 0.09}px ui-sans-serif, system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CACAO 72", x + bw / 2, y + bh / 2);
  ctx.restore();
  // folded flap (mirror triangle)
  if (k > 0.01) {
    ctx.fillStyle = "#c8ccd4";
    ctx.beginPath();
    ctx.moveTo(x + p, y);
    ctx.lineTo(x, y + p);
    ctx.lineTo(x + Math.min(p, bw) * 0.0 - p * 0.15, y - p * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.moveTo(x + p, y);
    ctx.lineTo(x, y + p);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.strokeRect(x, y, bw, bh);
};

export const food: Record<string, DrawFn> = {
  pourmotion, drizzledrop, steamrise, sizzleaction, bitereveal, splashcatch, mixswirl, flipflame, garnishdrop, packagingpeel,
};
