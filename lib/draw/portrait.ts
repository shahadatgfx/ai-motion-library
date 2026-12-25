import { Ctx, DrawFn, TAU, bg, circle, clamp, easeInOut, inv, lerp, noise1, rnd, smooth } from "./helpers";

// Scene C — stylized portrait character. Labelled "stylized demonstration" in the UI.

export interface Face {
  yaw?: number; // -1..1 (left..right)
  pitch?: number; // -1..1 (down..up)
  roll?: number; // radians
  blink?: number; // 0 open .. 1 closed
  smile?: number; // 0..1
  mouthOpen?: number; // 0..1
  mouthRound?: number; // 0..1 "O" shape
  brows?: number; // -1 frown .. 1 raised
  gazeX?: number; // -1..1
  gazeY?: number;
  squint?: number;
  hairWind?: number; // 0..1 amplitude
  t?: number;
  age?: number; // 0..1
  offsetX?: number;
  offsetY?: number;
  scale?: number;
}

export function drawFace(ctx: Ctx, w: number, h: number, f: Face) {
  const yaw = f.yaw ?? 0, pitch = f.pitch ?? 0, age = f.age ?? 0;
  const s = (f.scale ?? 1) * h;
  const cx = w / 2 + (f.offsetX ?? 0), cy = h * 0.48 + (f.offsetY ?? 0);
  const skin = `rgb(${lerp(224, 210, age)},${lerp(178, 168, age)},${lerp(148, 146, age)})`;
  const hair = age > 0.5 ? `rgb(${lerp(60, 200, (age - 0.5) * 2)},${lerp(40, 198, (age - 0.5) * 2)},${lerp(30, 196, (age - 0.5) * 2)})` : "#3b2a20";
  const wind = f.hairWind ?? 0, tt = f.t ?? 0;

  // shoulders
  ctx.fillStyle = "#2c3e5a";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.42, h);
  ctx.quadraticCurveTo(cx - s * 0.4, cy + s * 0.32, cx, cy + s * 0.3);
  ctx.quadraticCurveTo(cx + s * 0.4, cy + s * 0.32, cx + s * 0.42, h);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.fillRect(cx - s * 0.06, cy + s * 0.12, s * 0.12, s * 0.2);

  ctx.save();
  ctx.translate(cx, cy + s * 0.15);
  ctx.rotate(f.roll ?? 0);
  ctx.translate(0, -s * 0.15 - pitch * s * 0.03);
  const hx = yaw * s * 0.05;

  // back hair with wind
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.ellipse(hx * 0.3, -s * 0.03, s * 0.22, s * 0.25, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.05 + (i / 8) * Math.PI * 1.1;
    const bx = Math.cos(a) * s * 0.2, by = -Math.sin(a) * s * 0.18;
    const flow = wind * (0.7 + 0.3 * noise1(tt * 3 + i)) * s * 0.18;
    ctx.strokeStyle = hair;
    ctx.lineWidth = s * 0.05;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + flow * 0.6, by + s * 0.05 + Math.sin(tt * 6 + i) * wind * s * 0.03, bx + flow, by + s * 0.12 + Math.sin(tt * 5 + i * 2) * wind * s * 0.05);
    ctx.stroke();
  }
  // ears
  circle(ctx, hx - s * 0.19 + yaw * s * 0.05, s * 0.01, s * 0.035 * (1 - Math.max(0, yaw) * 0.8), skin);
  circle(ctx, hx + s * 0.19 + yaw * s * 0.05, s * 0.01, s * 0.035 * (1 + Math.min(0, yaw) * 0.8), skin);
  // head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(hx, 0, s * 0.18 * (1 - Math.abs(yaw) * 0.08), s * 0.22, 0, 0, TAU);
  ctx.fill();
  // fringe
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.ellipse(hx + yaw * s * 0.02 + wind * s * 0.03 * Math.sin(tt * 4), -s * 0.15, s * 0.19, s * 0.09, -0.1 + wind * 0.1 * Math.sin(tt * 5), Math.PI, TAU);
  ctx.fill();

  const fx = hx + yaw * s * 0.07; // facial features shift with yaw
  const fy = -pitch * s * 0.04;
  // brows
  const browY = fy - s * 0.07 - (f.brows ?? 0) * s * 0.025;
  ctx.strokeStyle = hair === "#3b2a20" ? "#2a1c14" : hair;
  ctx.lineWidth = s * 0.014;
  for (const side of [-1, 1]) {
    const ex = fx + side * s * 0.07 * (1 - Math.abs(yaw) * 0.25) + (side === Math.sign(yaw) ? 0 : 0);
    ctx.beginPath();
    ctx.moveTo(ex - s * 0.035, browY + ((f.brows ?? 0) < 0 ? -side * 0 : 0) + (side * (f.brows ?? 0) < 0 ? s * 0.01 : 0));
    ctx.quadraticCurveTo(ex, browY - s * 0.012, ex + s * 0.035, browY + ((f.brows ?? 0) < 0 ? s * 0.012 : 0));
    ctx.stroke();
  }
  // eyes
  const blink = clamp(f.blink ?? 0), squint = clamp(f.squint ?? 0);
  const open = (1 - blink) * (1 - squint * 0.6);
  for (const side of [-1, 1]) {
    const ex = fx + side * s * 0.07 * (1 - Math.abs(yaw) * 0.25);
    const ey = fy - s * 0.02;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(ex, ey, s * 0.032, Math.max(0.5, s * 0.022 * open), 0, 0, TAU);
    ctx.fill();
    if (open > 0.15) {
      circle(ctx, ex + (f.gazeX ?? 0) * s * 0.014 + yaw * s * 0.006, ey + (f.gazeY ?? 0) * s * 0.008, s * 0.015 * Math.min(1, open * 1.3), "#2b2018");
      circle(ctx, ex + (f.gazeX ?? 0) * s * 0.014 + yaw * s * 0.006 + s * 0.005, ey - s * 0.005, s * 0.004, "#fff");
    }
    ctx.strokeStyle = "#5a3d2e";
    ctx.lineWidth = s * 0.008;
    ctx.beginPath();
    ctx.ellipse(ex, ey, s * 0.033, Math.max(0.5, s * 0.023 * open), 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    if (age > 0.3) {
      ctx.strokeStyle = `rgba(120,80,60,${(age - 0.3) * 0.9})`;
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(ex + side * s * 0.04, ey - s * 0.005 + k * s * 0.008);
        ctx.lineTo(ex + side * s * 0.055, ey - s * 0.01 + k * s * 0.012);
        ctx.stroke();
      }
    }
  }
  // nose
  ctx.strokeStyle = "rgba(150,95,75,0.7)";
  ctx.lineWidth = s * 0.01;
  ctx.beginPath();
  ctx.moveTo(fx + yaw * s * 0.02, fy);
  ctx.quadraticCurveTo(fx + yaw * s * 0.04 + s * 0.015, fy + s * 0.05, fx + yaw * s * 0.02 - s * 0.01, fy + s * 0.055);
  ctx.stroke();
  // cheeks
  const smile = clamp(f.smile ?? 0);
  if (smile > 0.1) {
    circle(ctx, fx - s * 0.1, fy + s * 0.06, s * 0.03, `rgba(240,120,120,${smile * 0.25})`);
    circle(ctx, fx + s * 0.1, fy + s * 0.06, s * 0.03, `rgba(240,120,120,${smile * 0.25})`);
  }
  // mouth
  const mo = clamp(f.mouthOpen ?? 0), mr = clamp(f.mouthRound ?? 0);
  const my = fy + s * 0.11;
  const mw = s * 0.055 * (1 + smile * 0.4) * (1 - mr * 0.55);
  ctx.fillStyle = "#7a2e2a";
  ctx.strokeStyle = "#8a3b34";
  ctx.lineWidth = s * 0.01;
  ctx.beginPath();
  if (mo > 0.05 || mr > 0.05) {
    const oh = s * (0.012 + mo * 0.05 + mr * 0.03);
    ctx.moveTo(fx - mw, my - smile * s * 0.012);
    ctx.quadraticCurveTo(fx, my - oh * 0.35, fx + mw, my - smile * s * 0.012);
    ctx.quadraticCurveTo(fx, my + oh + smile * s * 0.02, fx - mw, my - smile * s * 0.012);
    ctx.fill();
    if (smile > 0.4 && mo > 0.2) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(fx - mw * 0.7, my - oh * 0.2, mw * 1.4, oh * 0.28);
    }
  } else {
    ctx.moveTo(fx - mw, my - smile * s * 0.015);
    ctx.quadraticCurveTo(fx, my + smile * s * 0.035 - (1 - smile) * 0, fx + mw, my - smile * s * 0.015);
    ctx.stroke();
  }
  if (age > 0.4) {
    ctx.strokeStyle = `rgba(120,80,60,${(age - 0.4) * 0.8})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx - s * 0.08, fy - s * 0.12);
    ctx.lineTo(fx + s * 0.08, fy - s * 0.12);
    ctx.moveTo(fx - s * 0.07, fy - s * 0.135);
    ctx.lineTo(fx + s * 0.07, fy - s * 0.135);
    ctx.moveTo(fx - s * 0.075, fy + s * 0.07);
    ctx.quadraticCurveTo(fx - s * 0.085, fy + s * 0.1, fx - s * 0.07, fy + s * 0.13);
    ctx.moveTo(fx + s * 0.075, fy + s * 0.07);
    ctx.quadraticCurveTo(fx + s * 0.085, fy + s * 0.1, fx + s * 0.07, fy + s * 0.13);
    ctx.stroke();
  }
  ctx.restore();
}

/** Full-body stylized figure. phase drives walk cycle; sit 0..1 seated→standing inverse. */
export function drawFigure(ctx: Ctx, x: number, ground: number, h: number, phase: number, walking: number, sit = 0, color = "#2c3e5a") {
  const H = h * 0.78;
  const hipY = ground - H * 0.45 + sit * H * 0.18;
  const bob = walking * Math.abs(Math.sin(phase)) * H * 0.02;
  const torsoTop = hipY - H * 0.33 - bob;
  ctx.lineCap = "round";
  // legs
  ctx.strokeStyle = "#1e2433";
  ctx.lineWidth = H * 0.07;
  for (const side of [-1, 1]) {
    const swing = Math.sin(phase + (side > 0 ? 0 : Math.PI)) * 0.45 * walking;
    let kx: number, ky: number, fx: number, fy: number;
    if (sit > 0.01) {
      kx = x + H * 0.2 * sit + side * H * 0.03;
      ky = lerp(hipY + H * 0.22, hipY + H * 0.02, sit);
      fx = kx;
      fy = ground;
    } else {
      kx = x + Math.sin(swing) * H * 0.22;
      ky = hipY + Math.cos(swing) * H * 0.22;
      const shin = swing - Math.max(0, -Math.sin(phase + (side > 0 ? 0 : Math.PI))) * 0.6 * walking;
      fx = kx + Math.sin(shin) * H * 0.23;
      fy = Math.min(ground, ky + Math.cos(shin) * H * 0.23);
    }
    ctx.beginPath();
    ctx.moveTo(x, hipY - bob);
    ctx.lineTo(kx, ky - bob);
    ctx.lineTo(fx, fy);
    ctx.stroke();
  }
  // torso
  ctx.strokeStyle = color;
  ctx.lineWidth = H * 0.13;
  ctx.beginPath();
  ctx.moveTo(x, hipY - bob);
  ctx.lineTo(x, torsoTop);
  ctx.stroke();
  // arms
  ctx.lineWidth = H * 0.055;
  for (const side of [-1, 1]) {
    const swing = Math.sin(phase + (side > 0 ? Math.PI : 0)) * 0.5 * walking;
    const ex = x + Math.sin(swing) * H * 0.17, ey = torsoTop + H * 0.03 + Math.cos(swing) * H * 0.17;
    ctx.beginPath();
    ctx.moveTo(x, torsoTop + H * 0.03);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex + Math.sin(swing + 0.3) * H * 0.15 + (sit > 0.01 ? H * 0.08 * sit : 0), ey + H * 0.15);
    ctx.stroke();
  }
  circle(ctx, x, torsoTop - H * 0.1, H * 0.085, "#e0b294");
  ctx.fillStyle = "#3b2a20";
  ctx.beginPath();
  ctx.arc(x, torsoTop - H * 0.11, H * 0.088, Math.PI, TAU);
  ctx.fill();
}

const portraitBg = (ctx: Ctx, w: number, h: number) => {
  bg(ctx, w, h, "#232a38", "#141821");
  ctx.fillStyle = "rgba(197,164,109,0.06)";
  circle(ctx, w * 0.5, h * 0.45, h * 0.42, "rgba(197,164,109,0.06)");
};

/** Natural blink envelope at given times. */
const blinkAt = (t: number, times: number[]) => Math.max(0, ...times.map((b) => 1 - Math.abs(t - b) / 0.09));

const blinktosmile: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const smile = smooth(3.4, 4.4, t) * (1 - smooth(7.2, 7.9, t));
  drawFace(ctx, w, h, { blink: blinkAt(t, [1.0, 2.4, 6.2]), smile, mouthOpen: smile * 0.35, squint: smile * 0.3, t });
};

const talkinghead: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const syll = Math.max(0, noise1(t * 7) * 0.8 + noise1(t * 13) * 0.4);
  const pause = (t % 3.2) > 2.7 ? 0 : 1;
  drawFace(ctx, w, h, {
    mouthOpen: syll * pause, yaw: noise1(t * 0.5) * 0.25, pitch: noise1(t * 0.8 + 4) * 0.3, roll: noise1(t * 0.4 + 9) * 0.04,
    blink: blinkAt(t, [1.3, 4.1, 6.9]), brows: Math.max(0, noise1(t * 1.2)) * 0.6, smile: 0.2, t,
  });
  // waveform
  for (let i = 0; i < 24; i++) {
    const a = Math.abs(noise1(t * 9 + i * 0.6)) * pause * h * 0.06 + 1;
    ctx.fillStyle = "rgba(197,164,109,0.7)";
    ctx.fillRect(w * 0.06 + i * w * 0.008, h * 0.9 - a / 2, w * 0.004, a);
  }
};

const hairwindblow: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const wind = 0.5 + 0.5 * Math.max(0, Math.sin(t * 0.8));
  for (let i = 0; i < 16; i++) {
    const x = ((rnd(i) * w + t * w * 0.5 * (1 + rnd(i + 2))) % (w * 1.2)) - w * 0.1;
    ctx.strokeStyle = `rgba(255,255,255,${0.12 * wind})`;
    ctx.beginPath();
    ctx.moveTo(x, rnd(i + 5) * h);
    ctx.lineTo(x + w * 0.06, rnd(i + 5) * h);
    ctx.stroke();
  }
  drawFace(ctx, w, h, { hairWind: wind, blink: blinkAt(t, [2, 5.5]), squint: wind * 0.2, smile: 0.25, roll: -wind * 0.03, t });
};

const walkintoframe: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#232a38", "#141821");
  const ground = h * 0.86;
  ctx.fillStyle = "#1b202b";
  ctx.fillRect(0, ground, w, h - ground);
  ctx.strokeStyle = "rgba(197,164,109,0.3)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(w / 2, ground + 4);
  ctx.lineTo(w / 2, ground + 14);
  ctx.stroke();
  ctx.setLineDash([]);
  const walkEnd = D * 0.6;
  const k = clamp(t / walkEnd);
  const x = lerp(-w * 0.1, w / 2, 1 - (1 - k) ** 1.6);
  const walking = 1 - smooth(0.8, 1, k);
  drawFigure(ctx, x, ground, h, t * 7.5, walking);
};

const turntocamera: DrawFn = (ctx, t, w, h, D) => {
  portraitBg(ctx, w, h);
  const k = easeInOut(inv(1.2, 3.2, t)) * (1 - easeInOut(inv(D - 1.4, D - 0.2, t)));
  drawFace(ctx, w, h, { yaw: lerp(-1, 0, k), gazeX: lerp(-1, 0, clamp(k * 1.3)), smile: k * 0.4, blink: blinkAt(t, [4.5]), t });
};

const expressionshift: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const sur = smooth(1.8, 2.4, t) * (1 - smooth(4, 4.6, t));
  const ple = smooth(4.2, 5, t) * (1 - smooth(7.4, 7.9, t));
  drawFace(ctx, w, h, { brows: sur * 1 + ple * 0.3, mouthRound: sur, mouthOpen: sur * 0.4 + ple * 0.3, smile: ple, squint: ple * 0.3, blink: blinkAt(t, [1, 6.3]), pitch: sur * 0.3, t });
  const lbl = sur > 0.5 ? "CURIOUS" : ple > 0.5 ? "PLEASED" : "NEUTRAL";
  ctx.font = `600 ${h * 0.05}px ui-monospace, monospace`;
  ctx.fillStyle = "#C5A46D";
  ctx.textAlign = "left";
  ctx.fillText(lbl, w * 0.05, h * 0.92);
};

const standupreveal: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h, "#232a38", "#141821");
  const ground = h * 0.88;
  ctx.fillStyle = "#1b202b";
  ctx.fillRect(0, ground, w, h - ground);
  const k = easeInOut(inv(1.5, 3.5, t)) * (1 - easeInOut(inv(D - 1.2, D - 0.1, t)));
  // stool
  ctx.fillStyle = "#4a3c2c";
  ctx.fillRect(w / 2 - h * 0.12, ground - h * 0.2, h * 0.18, h * 0.03);
  ctx.fillRect(w / 2 - h * 0.1, ground - h * 0.2, h * 0.02, h * 0.2);
  ctx.fillRect(w / 2 + h * 0.03, ground - h * 0.2, h * 0.02, h * 0.2);
  drawFigure(ctx, w / 2 + lerp(-h * 0.03, h * 0.12, k), ground, h, 0, 0, 1 - k);
};

const laughreaction: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const l = smooth(1.6, 2.2, t) * (1 - smooth(6, 7, t));
  const shake = l * Math.sin(t * 18) * 0.5 + l * 0.5;
  drawFace(ctx, w, h, { smile: 0.3 + l * 0.7, mouthOpen: l * (0.6 + 0.3 * Math.abs(Math.sin(t * 12))), squint: l * 0.85, pitch: shake * 0.9, roll: l * 0.08, brows: l * 0.4, blink: blinkAt(t, [0.8]), offsetY: -shake * h * 0.01, t });
};

const confidentnod: DrawFn = (ctx, t, w, h) => {
  portraitBg(ctx, w, h);
  const n = (a: number) => Math.sin(clamp((t - a) / 0.7) * Math.PI);
  const pitch = -(n(2) * 0.9 + n(4.6) * 0.6);
  drawFace(ctx, w, h, { pitch, smile: 0.35 + smooth(2, 3, t) * 0.2, blink: blinkAt(t, [1, 3.6, 6.5]), brows: -0.15, t, offsetY: -pitch * h * 0.012 });
};

const glanceaway: DrawFn = (ctx, t, w, h, D) => {
  portraitBg(ctx, w, h);
  const eyes = easeInOut(inv(2, 2.35, t)) * (1 - easeInOut(inv(D - 1.6, D - 1.2, t)));
  const head = easeInOut(inv(2.15, 3, t)) * (1 - easeInOut(inv(D - 1.5, D - 0.6, t)));
  drawFace(ctx, w, h, { gazeX: eyes * 1, gazeY: eyes * -0.3, yaw: head * 0.45, blink: blinkAt(t, [1, 4.8]), smile: 0.15, brows: head * 0.2, t });
};

export const portrait: Record<string, DrawFn> = {
  blinktosmile, talkinghead, hairwindblow, walkintoframe, turntocamera, expressionshift, standupreveal, laughreaction, confidentnod, glanceaway,
};
