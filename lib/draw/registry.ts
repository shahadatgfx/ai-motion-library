import type { DrawFn } from "./helpers";
import { cinematic } from "./cinematic";
import { portrait } from "./portrait";
import { transform } from "./transform";
import { elements } from "./elements";
import { social } from "./social";
import { scifi } from "./scifi";
import { food } from "./food";
import { environment2d } from "./environment";

/** slug → 2D demonstration renderer. */
export const DRAW_REGISTRY: Record<string, DrawFn> = {
  ...cinematic, ...portrait, ...transform, ...elements, ...social, ...scifi, ...food, ...environment2d,
};
