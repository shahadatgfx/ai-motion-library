import { DrawFn, GOLD, TAU, bg, circle, clamp, easeInOut, easeOut, easeOutBack, easeOutElastic, glow, inv, lerp, plate, DAY, roundRect, smooth } from "./helpers";

const font = (w: number, size: number, weight = 700) => `${weight} ${size}px ui-sans-serif, system-ui, sans-serif`;

// 61 — text reveal: words rise from a mask with stagger.
const textrevealmotion: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const lines = [["SEE", "EVERY"], ["MOTION."]];
  const size = h * 0.17;
  ctx.font = font(w, size, 800);
  ctx.textBaseline = "alphabetic";
  let n = 0;
  const out = smooth(D - 1, D - 0.3, t);
  lines.forEach((words, li) => {
    const y = h * 0.45 + li * size * 1.1;
    const total = ctx.measureText(words.join(" ")).width;
    let x = w / 2 - total / 2;
    words.forEach((word) => {
      const k = easeOut(inv(0.4 + n * 0.25, 1.1 + n * 0.25, t));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y - size * 0.95, w, size * 1.15);
      ctx.clip();
      ctx.fillStyle = n === 2 ? GOLD : "#F5F5F5";
      ctx.globalAlpha = 1 - out;
      ctx.textAlign = "left";
      ctx.fillText(word, x, y + (1 - k) * size * 1.1 - out * size * 0.3);
      ctx.restore();
      x += ctx.measureText(word + " ").width;
      n++;
    });
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = GOLD;
  ctx.fillRect(w / 2 - w * 0.15 * easeOut(inv(1.4, 2.2, t)), h * 0.8, w * 0.3 * easeOut(inv(1.4, 2.2, t)), 2);
};

// 62 — logo form: strokes draw on, fill fades in, wordmark slides in.
const logoformmotion: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const cx = w * 0.38, cy = h / 2, r = h * 0.2;
  const s1 = easeInOut(inv(0.3, 1.8, t)), s2 = easeInOut(inv(1.2, 2.6, t)), fill = smooth(2.4, 3.2, t), word = easeOut(inv(3, 4, t));
  const out = smooth(D - 0.8, D - 0.1, t);
  ctx.globalAlpha = 1 - out;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * s1);
  ctx.stroke();
  // monogram: triangle "A" mark
  const pts: [number, number][] = [[cx - r * 0.5, cy + r * 0.45], [cx, cy - r * 0.55], [cx + r * 0.5, cy + r * 0.45]];
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  const segLen = s2 * 2;
  ctx.lineTo(lerp(pts[0][0], pts[1][0], clamp(segLen)), lerp(pts[0][1], pts[1][1], clamp(segLen)));
  if (segLen > 1) ctx.lineTo(lerp(pts[1][0], pts[2][0], clamp(segLen - 1)), lerp(pts[1][1], pts[2][1], clamp(segLen - 1)));
  ctx.stroke();
  if (fill > 0) {
    ctx.fillStyle = `rgba(197,164,109,${fill * 0.9})`;
    ctx.beginPath();
    ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(11,13,18,${fill})`;
    ctx.fillRect(cx - r * 0.25, cy + r * 0.12, r * 0.5, r * 0.08);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx + r * 1.3, 0, w, h);
  ctx.clip();
  ctx.font = font(w, h * 0.11, 700);
  ctx.fillStyle = "#F5F5F5";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Atelier", cx + r * 1.4 - (1 - word) * w * 0.3, cy - h * 0.03);
  ctx.font = font(w, h * 0.045, 500);
  ctx.fillStyle = "#9CA3AF";
  ctx.fillText("STUDIO", cx + r * 1.42 - (1 - word) * w * 0.3, cy + h * 0.07);
  ctx.restore();
  ctx.globalAlpha = 1;
};

// 63 — parallax layers: four depth layers scroll at different speeds.
const parallaxlayers: DrawFn = (ctx, t, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#f2c99a");
  g.addColorStop(1, "#f7e2c4");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  circle(ctx, w * 0.7, h * 0.3, h * 0.08, "#fff3dc");
  const layers = [
    { c: "#d9a982", y: 0.5, amp: 0.12, f: 3, sp: 0.02 },
    { c: "#b97d62", y: 0.6, amp: 0.1, f: 5, sp: 0.06 },
    { c: "#7d4f4a", y: 0.72, amp: 0.08, f: 7, sp: 0.14 },
    { c: "#3c2a32", y: 0.84, amp: 0.06, f: 11, sp: 0.32 },
  ];
  layers.forEach((L, i) => {
    const off = t * w * L.sp;
    ctx.fillStyle = L.c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const u = (x + off) / w;
      ctx.lineTo(x, h * L.y - Math.abs(Math.sin(u * L.f + i)) * h * L.amp - Math.sin(u * L.f * 2.3) * h * 0.02);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  });
  // speed legend
  ctx.font = font(w, h * 0.04, 600);
  ctx.fillStyle = "rgba(11,13,18,0.7)";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(245,235,220,0.85)";
  ctx.fillText("FAR 0.1×  ·  MID 0.5×  ·  NEAR 1.6×", w * 0.04, h * 0.94);
};

// 64 — carousel swipe: cards slide one position every ~1.6s with dots.
const carouselswipe: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h);
  const step = 1.6, n = 5;
  const idx = Math.floor(t / step), k = easeInOut(smooth(0.6, 1, (t % step) / step));
  const pos = idx + k;
  const cw = w * 0.42, ch = h * 0.62, gap = w * 0.05;
  const hues = [32, 200, 340, 150, 260];
  for (let i = -1; i < n + 2; i++) {
    const rel = i - pos;
    const x = w / 2 + rel * (cw + gap) - cw / 2;
    if (x > w || x + cw < 0) continue;
    const ii = ((i % n) + n) % n;
    const sc = 1 - Math.min(1, Math.abs(rel)) * 0.12;
    ctx.save();
    ctx.translate(x + cw / 2, h * 0.45);
    ctx.scale(sc, sc);
    ctx.fillStyle = `hsl(${hues[ii]},45%,${Math.abs(rel) < 0.5 ? 55 : 35}%)`;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 12);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = font(w, h * 0.09, 800);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(ii + 1).padStart(2, "0"), 0, 0);
    ctx.restore();
  }
  for (let i = 0; i < n; i++) circle(ctx, w / 2 + (i - 2) * 14, h * 0.88, i === Math.round(pos) % n ? 4 : 2.5, i === Math.round(pos) % n ? GOLD : "#4b5262");
  // swipe hand
  const sw = (t % step) / step;
  if (sw > 0.5) circle(ctx, lerp(w * 0.7, w * 0.3, inv(0.55, 1, sw)), h * 0.72, 8, "rgba(245,245,245,0.5)");
};

// 65 — countdown: 3, 2, 1, GO with punch scale and ring.
const countdownmotion: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const step = D / 4;
  const i = Math.min(3, Math.floor(t / step));
  const k = (t % step) / step;
  const txt = ["3", "2", "1", "GO"][i];
  const sc = easeOutBack(inv(0, 0.25, k)) * (1 - smooth(0.85, 1, k) * 0.3);
  ctx.strokeStyle = "#303744";
  ctx.lineWidth = 4;
  circle(ctx, w / 2, h / 2, h * 0.33, undefined, "#303744", 4);
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, h * 0.33, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k));
  ctx.stroke();
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(sc, sc);
  ctx.globalAlpha = 1 - smooth(0.85, 1, k);
  ctx.font = font(w, h * (i === 3 ? 0.24 : 0.36), 800);
  ctx.fillStyle = i === 3 ? GOLD : "#F5F5F5";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(txt, 0, h * 0.015);
  ctx.restore();
};

// 66 — price flip: split-flap card flips from old price to sale price.
const priceflip: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const k = easeInOut(inv(2, 3, t)) * (1 - easeInOut(inv(D - 0.8, D - 0.1, t)));
  const cw = w * 0.42, ch = h * 0.5, x = w / 2 - cw / 2, y = h * 0.28;
  const drawHalf = (txt: string, top: boolean, scaleY: number, color: string) => {
    ctx.save();
    ctx.translate(0, h * 0.53);
    ctx.scale(1, scaleY);
    ctx.translate(0, -h * 0.53);
    ctx.beginPath();
    ctx.rect(x, top ? y : h * 0.53, cw, ch / 2);
    ctx.clip();
    ctx.fillStyle = "#1B202B";
    roundRect(ctx, x, y, cw, ch, 10);
    ctx.fill();
    ctx.font = font(w, h * 0.2, 800);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, w / 2, h * 0.535);
    ctx.restore();
  };
  const oldP = "$129", newP = "$79";
  // static halves
  drawHalf(newP, true, 1, GOLD);
  drawHalf(oldP, false, 1, "#F5F5F5");
  if (k < 0.5) drawHalf(oldP, true, 1 - k * 2, "#F5F5F5");
  else drawHalf(newP, false, (k - 0.5) * 2, GOLD);
  if (k >= 0.5) { drawHalf(newP, true, 1, GOLD); }
  ctx.fillStyle = "#0B0D12";
  ctx.fillRect(x, h * 0.528, cw, 2);
  const tag = easeOutBack(inv(3, 3.5, t)) * (1 - smooth(D - 0.8, D - 0.1, t));
  if (tag > 0) {
    ctx.save();
    ctx.translate(x + cw, y);
    ctx.rotate(0.2);
    ctx.scale(tag, tag);
    ctx.fillStyle = "#d9534f";
    roundRect(ctx, -w * 0.08, -h * 0.05, w * 0.16, h * 0.1, 6);
    ctx.fill();
    ctx.font = font(w, h * 0.05, 800);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText("-40%", 0, 1);
    ctx.restore();
  }
  ctx.font = font(w, h * 0.05, 500);
  ctx.fillStyle = "#9CA3AF";
  ctx.textAlign = "center";
  ctx.fillText(k > 0.5 ? "LIMITED OFFER" : "REGULAR PRICE", w / 2, h * 0.88);
};

// 67 — before/after: divider sweeps between a dull "before" and graded "after".
const beforeaftermorph: DrawFn = (ctx, t, w, h, D) => {
  const div = w * (0.5 + 0.38 * Math.sin((t / D) * TAU));
  plate(ctx, w, h, { ...DAY, sun: { x: w * 0.8, y: h * 0.2, r: h * 0.04, color: "#fff2c0" }, windows: 0.4, shadowLen: -0.5 });
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, div, h);
  ctx.clip();
  ctx.globalCompositeOperation = "saturation";
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(60,60,60,0.35)";
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.fillStyle = "#fff";
  ctx.fillRect(div - 1, 0, 2, h);
  circle(ctx, div, h / 2, h * 0.05, "#fff");
  ctx.fillStyle = "#0B0D12";
  ctx.font = font(w, h * 0.05, 800);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("‹›", div, h / 2);
  const tag = (s: string, x: number) => {
    ctx.fillStyle = "rgba(11,13,18,0.7)";
    roundRect(ctx, x - w * 0.07, h * 0.05, w * 0.14, h * 0.08, 6);
    ctx.fill();
    ctx.fillStyle = "#F5F5F5";
    ctx.font = font(w, h * 0.04, 700);
    ctx.fillText(s, x, h * 0.09);
  };
  tag("BEFORE", w * 0.1);
  tag("AFTER", w * 0.9);
};

// 68 — stat boost: counter climbs while bars grow.
const statboost: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const k = easeOut(inv(0.4, D * 0.55, t)) * (1 - smooth(D - 0.6, D, t));
  const vals = [0.35, 0.5, 0.42, 0.68, 0.87];
  const bw = w * 0.07, base = h * 0.85;
  vals.forEach((v, i) => {
    const kk = easeOutBack(clamp(k * 1.4 - i * 0.1));
    const bh = v * h * 0.55 * kk;
    ctx.fillStyle = i === 4 ? GOLD : "#303744";
    roundRect(ctx, w * 0.52 + i * bw * 1.35, base - bh, bw, Math.max(1, bh), 4);
    ctx.fill();
  });
  ctx.font = font(w, h * 0.26, 800);
  ctx.fillStyle = "#F5F5F5";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(`${Math.round(87 * k)}%`, w * 0.07, h * 0.6);
  ctx.font = font(w, h * 0.05, 500);
  ctx.fillStyle = "#9CA3AF";
  ctx.fillText("CUSTOMER GROWTH", w * 0.08, h * 0.72);
  ctx.fillStyle = "#4ade80";
  ctx.fillText(`▲ +${(23.4 * k).toFixed(1)}% YoY`, w * 0.08, h * 0.81);
};

// 69 — review popup: star cards pop in and stack.
const reviewpopup: DrawFn = (ctx, t, w, h, D) => {
  bg(ctx, w, h);
  const reviews = [["Absolutely stunning results.", "Maya R."], ["Saved us hours every week.", "Jon P."], ["Best purchase this year!", "Lena K."]];
  const out = smooth(D - 0.6, D, t);
  reviews.forEach(([txt, who], i) => {
    const k = easeOutElastic(inv(0.5 + i * 1.3, 1.6 + i * 1.3, t));
    if (k <= 0) return;
    const cw = w * 0.6, ch = h * 0.21;
    const x = w * (0.12 + i * 0.1), y = h * (0.17 + i * 0.25);
    ctx.save();
    ctx.translate(x + cw / 2, y + ch / 2);
    ctx.scale(k * (1 - out), k * (1 - out));
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#F5F5F5";
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = GOLD;
    ctx.font = font(w, h * 0.05, 700);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("★★★★★", -cw / 2 + 12, -ch / 2 + ch * 0.28);
    ctx.fillStyle = "#151922";
    ctx.font = font(w, h * 0.045, 600);
    ctx.fillText(txt, -cw / 2 + 12, ch * 0.02);
    ctx.fillStyle = "#6b7280";
    ctx.font = font(w, h * 0.035, 500);
    ctx.fillText(`— ${who}`, -cw / 2 + 12, ch * 0.3);
    ctx.restore();
  });
};

// 70 — CTA pulse: button breathes with expanding glow rings; cursor clicks.
const ctapulse: DrawFn = (ctx, t, w, h) => {
  bg(ctx, w, h);
  const cx = w / 2, cy = h / 2, bw = w * 0.36, bh = h * 0.16;
  for (let r = 0; r < 3; r++) {
    const k = ((t * 0.7 + r / 3) % 1);
    ctx.strokeStyle = `rgba(197,164,109,${0.6 * (1 - k)})`;
    ctx.lineWidth = 2;
    roundRect(ctx, cx - bw / 2 - k * w * 0.08, cy - bh / 2 - k * h * 0.08, bw + k * w * 0.16, bh + k * h * 0.16, bh / 2 + k * h * 0.08);
    ctx.stroke();
  }
  const click = (t % 2.5) > 2 && (t % 2.5) < 2.15;
  const sc = 1 + Math.sin(t * 4.4) * 0.03 - (click ? 0.05 : 0);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  glow(ctx, 0, 0, bw * 0.7, "rgba(197,164,109,0.35)");
  ctx.fillStyle = GOLD;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.fillStyle = "#0B0D12";
  ctx.font = font(w, h * 0.065, 800);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Shop Now →", 0, 1);
  ctx.restore();
  // cursor
  const ct = t % 2.5;
  const cxp = lerp(w * 0.85, cx + bw * 0.25, easeInOut(inv(0.8, 1.9, ct))), cyp = lerp(h * 0.9, cy + bh * 0.2, easeInOut(inv(0.8, 1.9, ct)));
  ctx.fillStyle = "#F5F5F5";
  ctx.beginPath();
  ctx.moveTo(cxp, cyp);
  ctx.lineTo(cxp + 10, cyp + 12);
  ctx.lineTo(cxp + 4, cyp + 12);
  ctx.lineTo(cxp + 1, cyp + 17);
  ctx.closePath();
  ctx.fill();
};

export const social: Record<string, DrawFn> = {
  textrevealmotion, logoformmotion, parallaxlayers, carouselswipe, countdownmotion, priceflip, beforeaftermorph, statboost, reviewpopup, ctapulse,
};
