import {
  DrawFn, DAY, GOLDEN, NIGHT, TAU, bg, circle, clamp, easeInOut, glow, hud, inv, lerp, lerpPlate, mixA, noise1, pingPong, plate, rgb, rnd, smooth,
} from "./helpers";

// 21 — slow motion: a droplet falls and splashes; time ramps from real-time to 12% and back.
const slowmotion: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#10151f", "#06080c");
  // speed ramp: map real time to scene time
  const p = t / D;
  const speed = p < 0.25 ? 1 : p < 0.35 ? lerp(1, 0.12, inv(0.25, 0.35, p)) : p < 0.85 ? 0.12 : lerp(0.12, 1, inv(0.85, 1, p));
  // integrate scene time analytically by sampling
  let st = 0;
  const steps = 60;
  for (let i = 0; i < steps; i++) {
    const pp = (i / steps) * p;
    const sp = pp < 0.25 ? 1 : pp < 0.35 ? lerp(1, 0.12, inv(0.25, 0.35, pp)) : pp < 0.85 ? 0.12 : lerp(0.12, 1, inv(0.85, 1, pp));
    st += (sp * p * D) / steps;
  }
  const cycle = 2.6;
  const ct = st % cycle;
  const waterY = h * 0.72;
  ctx.fillStyle = "#123049";
  ctx.fillRect(0, waterY, w, h - waterY);
  const fallT = 0.9;
  if (ct < fallT) {
    const y = lerp(h * 0.05, waterY, (ct / fallT) ** 2);
    // trail longer at high speed
    const trail = speed * h * 0.12;
    const g = ctx.createLinearGradient(0, y - trail, 0, y);
    g.addColorStop(0, "rgba(140,200,255,0)");
    g.addColorStop(1, "rgba(140,200,255,0.6)");
    ctx.fillStyle = g;
    ctx.fillRect(w / 2 - 3, y - trail, 6, trail);
    circle(ctx, w / 2, y, h * 0.03, "#9fd4ff");
  } else {
    const k = ct - fallT;
    // crown droplets
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i / 13) * Math.PI;
      const v = h * (0.5 + rnd(i) * 0.4);
      const x = w / 2 + Math.cos(a) * v * k * 0.9;
      const y = waterY + Math.sin(a) * v * k + 0.5 * h * 2.2 * k * k;
      if (y < waterY + 4) circle(ctx, x, y, h * 0.012 * (1 - k * 0.3), "#b8e2ff");
    }
    for (let r = 0; r < 3; r++) {
      const rr = (k - r * 0.25) * w * 0.25;
      if (rr > 0) {
        ctx.strokeStyle = `rgba(160,210,255,${clamp(0.6 - rr / (w * 0.5))})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w / 2, waterY + 4, rr, rr * 0.18, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
  hud(ctx, `SPEED ${Math.round(speed * 100)}%`, w, h);
};

// 22 — timelapse: sun arcs across the sky, shadow sweeps, clouds streak, clock spins.
const timelapse: DrawFn = (ctx, t, w, h, D) => {
  const p = t / D;
  const sunA = lerp(Math.PI * 1.05, Math.PI * 1.95, p);
  const sx = w / 2 + Math.cos(sunA) * w * 0.45, sy = h * 0.66 + Math.sin(sunA) * h * 0.55;
  const elev = clamp(-Math.sin(sunA));
  const warm = 1 - elev;
  const base = lerpPlate(DAY, GOLDEN, warm * 0.8);
  plate(ctx, w, h, { ...base, sun: { x: sx, y: sy, r: h * 0.04, color: warm > 0.6 ? "#ffb070" : "#fff4d0" }, shadowLen: -Math.cos(sunA) * 1.2 });
  // streaking clouds
  for (let i = 0; i < 6; i++) {
    const x = ((rnd(i) * w + t * w * 0.35 * (0.7 + rnd(i + 9) * 0.6)) % (w * 1.4)) - w * 0.2;
    const y = h * (0.08 + rnd(i + 3) * 0.3);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.09, h * 0.025, 0, 0, TAU);
    ctx.fill();
  }
  // clock
  const cx = w * 0.1, cy = h * 0.15, r = h * 0.07;
  circle(ctx, cx, cy, r, "rgba(11,13,18,0.6)", "#C0C8D2", 1.5);
  ctx.strokeStyle = "#F5F5F5";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(p * TAU * 12) * r * 0.8, cy - Math.cos(p * TAU * 12) * r * 0.8);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(p * TAU) * r * 0.5, cy - Math.cos(p * TAU) * r * 0.5);
  ctx.stroke();
  hud(ctx, `${String(6 + Math.floor(p * 13)).padStart(2, "0")}:00`, w, h);
};

// 23 — light sweep: a band of light glides across a facade/product.
const lightsweep: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#121620", "#07090d");
  const p = (t / D) * 1.6 % 1;
  // product: tall bottle silhouette + building block
  ctx.save();
  ctx.beginPath();
  const bx = w * 0.3, bw = w * 0.4, by = h * 0.18, bh = h * 0.66;
  ctx.moveTo(bx, by + bh);
  ctx.lineTo(bx, by + h * 0.12);
  ctx.lineTo(bx + bw * 0.3, by);
  ctx.lineTo(bx + bw, by);
  ctx.lineTo(bx + bw, by + bh);
  ctx.closePath();
  const base = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  base.addColorStop(0, "#2a2f3a");
  base.addColorStop(1, "#1a1e27");
  ctx.fillStyle = base;
  ctx.fill();
  ctx.clip();
  // window lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(bx, by + (bh / 8) * i); ctx.lineTo(bx + bw, by + (bh / 8) * i); ctx.stroke(); }
  const x = lerp(-w * 0.3, w * 1.3, p);
  const g = ctx.createLinearGradient(x - w * 0.12, 0, x + w * 0.12, h * 0.2);
  g.addColorStop(0, "rgba(255,240,210,0)");
  g.addColorStop(0.5, "rgba(255,240,210,0.75)");
  g.addColorStop(1, "rgba(255,240,210,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.fillStyle = "rgba(197,164,109,0.15)";
  ctx.fillRect(0, by + bh, w, 2);
};

// 24 — lens flare pass: a light source crosses frame; ghosts mirror through center + anamorphic streak.
const lensflarepass: DrawFn = (ctx, t, w, h, D) => {
  const p = t / D;
  plate(ctx, w, h, { ...lerpPlate(GOLDEN, NIGHT, 0.45), windows: 0.6 });
  const lx = lerp(-w * 0.1, w * 1.1, p), ly = h * 0.22 + Math.sin(p * Math.PI) * -h * 0.05;
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, lx, ly, h * 0.35, "rgba(255,210,150,0.9)");
  // anamorphic streak
  const sg = ctx.createLinearGradient(lx - w * 0.6, 0, lx + w * 0.6, 0);
  sg.addColorStop(0, "rgba(120,170,255,0)");
  sg.addColorStop(0.5, "rgba(170,210,255,0.8)");
  sg.addColorStop(1, "rgba(120,170,255,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(lx - w * 0.6, ly - 1.5, w * 1.2, 3);
  // ghosts along line through center
  const cx = w / 2, cy = h / 2;
  const ghosts = [[-0.4, 0.05, "rgba(120,255,180,0.25)"], [-0.8, 0.09, "rgba(255,140,200,0.2)"], [-1.2, 0.04, "rgba(140,180,255,0.3)"], [0.5, 0.03, "rgba(255,220,140,0.3)"]] as const;
  for (const [k, r, c] of ghosts) {
    const gx = cx + (lx - cx) * k, gy = cy + (ly - cy) * k;
    circle(ctx, gx, gy, h * r * 1.4, c);
    circle(ctx, gx, gy, h * r * 1.4, undefined, "rgba(255,255,255,0.15)");
  }
  ctx.globalCompositeOperation = "source-over";
  circle(ctx, lx, ly, h * 0.025, "#fff");
};

// 25 — rainfall: angled streaks, puddle ripples, overcast plate.
const rainfall: DrawFn = (ctx, t, w, h) => {
  plate(ctx, w, h, { skyTop: [70, 78, 92], skyBottom: [120, 128, 138], ground: [52, 60, 56], building: [150, 150, 150], windows: 0.4 });
  ctx.fillStyle = "rgba(20,24,30,0.25)";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(200,215,230,0.55)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 140; i++) {
    const speed = h * (1.6 + rnd(i) * 0.8);
    const y = ((rnd(i + 200) * h + t * speed) % (h * 1.1)) - h * 0.05;
    const x = (rnd(i + 400) * w * 1.2 - w * 0.1 + y * 0.15) % w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - h * 0.012, y + h * 0.05);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const period = 0.9;
    const k = ((t + rnd(i) * period) % period) / period;
    const x = rnd(i + 50) * w, y = h * (0.88 + rnd(i + 70) * 0.1);
    ctx.strokeStyle = `rgba(210,225,240,${0.6 * (1 - k)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, k * w * 0.04, k * h * 0.012, 0, 0, TAU);
    ctx.stroke();
  }
};

// 26 — golden hour fade: midday warms into golden light; sun lowers; shadows lengthen.
const goldenhourfade: DrawFn = (ctx, t, w, h, D) => {
  const k = pingPong(t / D, 0.3);
  const sy = lerp(h * 0.12, h * 0.6, k);
  plate(ctx, w, h, { ...lerpPlate(DAY, GOLDEN, k), sun: { x: w * 0.82, y: sy, r: h * 0.04, color: k > 0.5 ? "#ffc078" : "#fff6dc" }, shadowLen: -lerp(0.15, 1.4, k) });
  ctx.fillStyle = `rgba(255,170,80,${k * 0.18})`;
  ctx.fillRect(0, 0, w, h);
  hud(ctx, k > 0.5 ? "GOLDEN HOUR" : "MIDDAY", w, h);
};

// 27 — fog roll: low fog layers drift in from the left and thicken.
const fogroll: DrawFn = (ctx, t, w, h, D) => {
  plate(ctx, w, h, { skyTop: [150, 160, 170], skyBottom: [200, 205, 208], ground: [80, 92, 80], building: [210, 208, 204], windows: 0.2 });
  const dens = smooth(0, 0.6, t / D);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 9; i++) {
      const sp = w * (0.04 + layer * 0.03);
      const x = ((rnd(i + layer * 20) * w * 1.6 + t * sp) % (w * 1.6)) - w * 0.3;
      const y = h * (0.58 + layer * 0.1 + rnd(i + 5) * 0.05);
      const front = clamp((x / w) * 1.2 + dens * 1.4 - 0.3);
      glow(ctx, x, y, w * (0.18 + rnd(i) * 0.1), "rgba(235,238,240,0.9)", 0.35 * front);
    }
  }
};

// 28 — dust particles floating in a sunbeam.
const dustparticles: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#16130f", "#0a0806");
  // window + beam
  ctx.fillStyle = "rgba(255,230,180,0.1)";
  ctx.beginPath();
  ctx.moveTo(w * 0.6, 0);
  ctx.lineTo(w * 0.85, 0);
  ctx.lineTo(w * 0.5, h);
  ctx.lineTo(w * 0.12, h);
  ctx.closePath();
  ctx.fill();
  const inBeam = (x: number, y: number) => {
    const l = lerp(w * 0.6, w * 0.12, y / h), r = lerp(w * 0.85, w * 0.5, y / h);
    return x > l && x < r;
  };
  for (let i = 0; i < 120; i++) {
    const x = (rnd(i) * w + noise1(t * 0.3 + i) * w * 0.05 + t * w * 0.01) % w;
    const y = (rnd(i + 99) * h - t * h * 0.012 * (0.5 + rnd(i + 3)) + h * 10) % h + noise1(t * 0.4 + i * 3) * h * 0.03;
    const b = inBeam(x, y);
    circle(ctx, x, y, b ? 1.6 + rnd(i) * 1.2 : 0.9, b ? "rgba(255,236,200,0.9)" : "rgba(255,236,200,0.15)");
  }
};

// 29 — bokeh shift: blurred orbs drift and breathe behind a sharp subject.
const bokehshift: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h, "#120d18", "#07060a");
  const cols = ["255,190,120", "255,140,160", "160,190,255", "255,230,170"];
  for (let i = 0; i < 26; i++) {
    const x = (rnd(i) * w * 1.2 + t * w * 0.03 * (rnd(i + 1) - 0.4) + w) % (w * 1.2) - w * 0.1;
    const y = rnd(i + 30) * h + Math.sin(t * 0.6 + i) * h * 0.03;
    const r = h * (0.04 + rnd(i + 60) * 0.08) * (1 + Math.sin(t * 0.8 + i) * 0.25);
    const c = cols[i % 4];
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
    g.addColorStop(0, `rgba(${c},0.32)`);
    g.addColorStop(0.9, `rgba(${c},0.4)`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // sharp subject: perfume bottle
  const cx = w / 2, by = h * 0.85;
  ctx.fillStyle = "#e8dcc4";
  ctx.fillRect(cx - w * 0.015, by - h * 0.58, w * 0.03, h * 0.08);
  const g = ctx.createLinearGradient(cx - w * 0.08, 0, cx + w * 0.08, 0);
  g.addColorStop(0, "rgba(197,164,109,0.9)");
  g.addColorStop(0.5, "rgba(255,236,200,0.95)");
  g.addColorStop(1, "rgba(150,120,70,0.9)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(cx - w * 0.08, by - h * 0.5, w * 0.16, h * 0.5, 10);
  ctx.fill();
};

// 30 — silhouette reveal: backlit black shape, then front light reveals colour and detail.
const silhouettereveal: DrawFn = (ctx, t, w, h, D) => {
  const k = smooth(0.25, 0.75, t / D) * (1 - smooth(0.92, 1, t / D));
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, rgb(mixA([255, 200, 140], [60, 70, 90], k)));
  g.addColorStop(1, rgb(mixA([255, 140, 80], [30, 34, 44], k)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w / 2, h * 0.75, h * 0.8, "rgba(255,230,180,0.9)", 1 - k);
  // figure
  const cx = w / 2, fy = h;
  const skin = rgb(mixA([10, 10, 12], [214, 170, 140], k));
  const coat = rgb(mixA([10, 10, 12], [60, 80, 120], k));
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.16, fy);
  ctx.quadraticCurveTo(cx - w * 0.15, h * 0.58, cx, h * 0.56);
  ctx.quadraticCurveTo(cx + w * 0.15, h * 0.58, cx + w * 0.16, fy);
  ctx.fill();
  circle(ctx, cx, h * 0.4, h * 0.13, skin);
  ctx.fillStyle = rgb(mixA([10, 10, 12], [50, 34, 26], k));
  ctx.beginPath();
  ctx.arc(cx, h * 0.38, h * 0.135, Math.PI, TAU);
  ctx.fill();
  if (k > 0.05) {
    ctx.globalAlpha = k;
    circle(ctx, cx - h * 0.045, h * 0.41, h * 0.012, "#222");
    circle(ctx, cx + h * 0.045, h * 0.41, h * 0.012, "#222");
    ctx.strokeStyle = "#7a3b30";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, h * 0.45, h * 0.035, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // rim light
  ctx.strokeStyle = `rgba(255,220,170,${0.8 * (1 - k)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, h * 0.4, h * 0.132, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  void easeInOut;
};

export const cinematic: Record<string, DrawFn> = {
  slowmotion, timelapse, lightsweep, lensflarepass, rainfall, goldenhourfade, fogroll, dustparticles, bokehshift, silhouettereveal,
};
