import { CODE_BY_SLUG, type MotionCode } from "./codes";

export type Speed = "Slow" | "Normal" | "Fast";
export type Movement = "Static" | "Smooth cinematic" | "Dynamic" | "Handheld";
export type Wind = "None" | "Gentle" | "Moderate" | "Strong";
export type Lighting = "Daylight" | "Golden hour" | "Sunset" | "Night";
export type Duration = 5 | 8 | 10 | 15;
export type Resolution = "1080p" | "4K target";
export type Aspect = "16:9" | "9:16" | "1:1" | "4:5";
export type Platform = "Google Flow" | "Kling" | "Higgsfield" | "Seedance" | "Generic AI video";
export type SubjectKind = "architecture" | "product" | "portrait" | "food" | "custom";

export interface BuilderOptions {
  speed: Speed;
  movement: Movement;
  wind: Wind;
  lighting: Lighting;
  duration: Duration;
  resolution: Resolution;
  aspect: Aspect;
  platform: Platform;
  subjectKind: SubjectKind;
  subject: string;
}

export const DEFAULT_OPTIONS: BuilderOptions = {
  speed: "Slow",
  movement: "Smooth cinematic",
  wind: "Gentle",
  lighting: "Daylight",
  duration: 8,
  resolution: "1080p",
  aspect: "16:9",
  platform: "Generic AI video",
  subjectKind: "architecture",
  subject: "a modern luxury residential building",
};

export const SUBJECT_PRESETS: Record<Exclude<SubjectKind, "custom">, string> = {
  architecture: "a modern luxury residential building",
  product: "a premium product on a clean studio set",
  portrait: "a person in a natural, well-lit setting",
  food: "a freshly plated dish on a rustic table",
};

const SPEED_SHORT: Record<Speed, string> = { Slow: "slow", Normal: "steady", Fast: "fast" };
const MOVEMENT_SHORT: Record<Movement, string> = {
  Static: "locked-off camera",
  "Smooth cinematic": "cinematic camera movement",
  Dynamic: "dynamic camera movement",
  Handheld: "handheld camera feel",
};
const WIND_SHORT: Record<Wind, string> = { None: "", Gentle: "gentle natural wind", Moderate: "moderate wind", Strong: "strong gusting wind" };
const LIGHT_SHORT: Record<Lighting, string> = { Daylight: "natural daylight", "Golden hour": "golden hour light", Sunset: "sunset light", Night: "night lighting" };

const MOVEMENT_LONG: Record<Movement, string> = {
  Static: "The camera remains locked off on a tripod with no drift.",
  "Smooth cinematic": "Camera motion is smooth and stabilised, like a professional gimbal or dolly.",
  Dynamic: "Camera motion is energetic and confident with purposeful acceleration.",
  Handheld: "Camera motion has a subtle, natural handheld quality without excessive shake.",
};
const SPEED_LONG: Record<Speed, string> = {
  Slow: "Movement is slow and deliberate.",
  Normal: "Movement runs at a natural, steady pace.",
  Fast: "Movement is quick and punchy.",
};
const WIND_LONG: Record<Wind, string> = {
  None: "The air is still; foliage and fabric do not move.",
  Gentle: "Trees, branches and leaves sway realistically in a gentle breeze.",
  Moderate: "Foliage and loose elements move noticeably in a moderate wind.",
  Strong: "Strong gusts bend trees and push loose elements, while solid structures remain perfectly stable.",
};
const LIGHT_LONG: Record<Lighting, string> = {
  Daylight: "Natural daylight with soft, realistic shadows that move subtly across surfaces.",
  "Golden hour": "Warm, low golden-hour sunlight with long soft shadows.",
  Sunset: "Rich sunset light with a warm sky gradient and gentle falloff.",
  Night: "Night-time lighting with realistic artificial lights, controlled highlights and clean shadows.",
};
const PRESERVE: Record<SubjectKind, string> = {
  architecture: "Maintain the original architectural structure and proportions. Preserve environmental continuity, realistic reflections and stable geometry.",
  product: "Preserve the product's exact shape, proportions, materials, colours and any logos or text.",
  portrait: "Preserve the subject's identity, facial features, skin texture and clothing throughout.",
  food: "Preserve the food's real textures, colours and plating; keep liquids physically believable.",
  custom: "Preserve the subject's original structure, proportions and details throughout.",
};
const AVOID = "Avoid unnatural movement, flickering, object deformation, warping and inconsistent lighting.";
const KIND_LABEL: Record<SubjectKind, string> = {
  architecture: "architectural", product: "product", portrait: "portrait", food: "food", custom: "",
};

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, ".");

export function shortPrompt(slugs: string[], o: BuilderOptions): string {
  const codes = slugs.map((s) => `/${s}`).join(" ");
  const mods = [
    o.movement === "Static" ? MOVEMENT_SHORT.Static : `${SPEED_SHORT[o.speed]} ${MOVEMENT_SHORT[o.movement]}`,
    WIND_SHORT[o.wind],
    o.lighting !== "Daylight" ? LIGHT_SHORT[o.lighting] : "",
  ].filter(Boolean);
  return `${codes} ${mods.join(", ")}`.trim();
}

function motionSentences(codes: MotionCode[]) {
  return codes.map((c, i) => sentence((i === 0 ? "" : i === codes.length - 1 ? "Additionally, " : "Combined with this, ") + c.prompt)).join(" ");
}

function tech(o: BuilderOptions) {
  return `${o.duration} seconds, ${o.aspect} aspect ratio, ${o.resolution === "4K target" ? "4K target resolution" : "1080p"}`;
}

export function expandedPrompt(slugs: string[], o: BuilderOptions): string {
  const codes = slugs.map((s) => CODE_BY_SLUG[s]).filter(Boolean);
  if (!codes.length) return "";
  const kind = KIND_LABEL[o.subjectKind];
  const subject = o.subject.trim() || SUBJECT_PRESETS.architecture;
  const motion = motionSentences(codes);
  const style = [SPEED_LONG[o.speed], MOVEMENT_LONG[o.movement], LIGHT_LONG[o.lighting], o.wind !== "None" || o.subjectKind === "architecture" ? WIND_LONG[o.wind] : ""].filter(Boolean).join(" ");
  const preserve = PRESERVE[o.subjectKind];
  const negatives = "flickering, morphing geometry, warped structures, unnatural motion, inconsistent lighting, extra objects, text artifacts";

  switch (o.platform) {
    case "Google Flow":
      // Flow responds well to a flowing cinematic paragraph; duration/aspect are chosen in its UI.
      return [
        `Create a photorealistic cinematic ${kind ? kind + " " : ""}video of ${subject}.`,
        motion,
        style,
        preserve,
        AVOID,
        `Target: ${tech(o)} (set duration and aspect ratio in Flow's settings).`,
      ].join(" ");
    case "Kling":
      // Kling separates the main prompt from a negative prompt field.
      return [
        `Subject: ${subject}.`,
        `Motion: ${motion}`,
        `Camera & style: ${style}`,
        `Consistency: ${preserve}`,
        `Settings: ${tech(o)}.`,
        ``,
        `Negative prompt: ${negatives}`,
      ].join("\n");
    case "Higgsfield":
      // Higgsfield exposes named camera-motion presets; pick the closest preset in the UI and describe the rest.
      return [
        `Camera motion preset: choose the closest match to ${codes.map((c) => c.name).join(" + ")}.`,
        `Prompt: Photorealistic cinematic shot of ${subject}. ${motion} ${style} ${preserve} ${AVOID}`,
        `Settings: ${tech(o)}.`,
      ].join("\n");
    case "Seedance":
      // Seedance favours concise, shot-oriented direction with clear camera language.
      return [
        `Shot: ${subject}, photorealistic, cinematic.`,
        `Camera: ${codes.filter((c) => c.category === "camera" || c.category === "product").map((c) => c.name.toLowerCase()).join(", ") || MOVEMENT_SHORT[o.movement]}; ${SPEED_SHORT[o.speed]} pace.`,
        `Action: ${motion}`,
        `Look: ${LIGHT_LONG[o.lighting]} ${o.wind !== "None" ? WIND_LONG[o.wind] : ""}`.trim(),
        `Keep: ${preserve} ${AVOID}`,
        `Format: ${tech(o)}.`,
      ].join("\n");
    default:
      return [`Create a photorealistic cinematic ${kind ? kind + " " : ""}video featuring ${subject}.`, motion, style, preserve, AVOID, `Format: ${tech(o)}.`].join(" ");
  }
}

/** Single-code "full prompt" used by the Copy Full Prompt button on each card. */
export function fullPromptFor(code: MotionCode): string {
  const kind: SubjectKind = code.useCases.includes("architecture")
    ? "architecture"
    : code.category === "portrait"
      ? "portrait"
      : code.category === "food"
        ? "food"
        : code.useCases.includes("product")
          ? "product"
          : "custom";
  const subject = kind === "custom" ? "the subject" : SUBJECT_PRESETS[kind];
  return `${code.code} — Create a photorealistic cinematic video of ${subject}. ${sentence(code.prompt)} ${PRESERVE[kind]} ${AVOID}`;
}
