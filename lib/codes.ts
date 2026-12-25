// AI Motion Library — single source of truth for all 100 codes.
// Slash-code names are preserved exactly as specified. Do not rename.

export type CategoryId =
  | "camera"
  | "product"
  | "cinematic"
  | "portrait"
  | "transform"
  | "elements"
  | "social"
  | "scifi"
  | "food"
  | "environment";

export type UseCase = "architecture" | "product" | "marketing" | "cinematic";

/** How the default (simulated) preview is rendered. */
export type Engine = "arch3d" | "studio3d" | "canvas2d";

/** Scene family used for the demonstration (spec section 6). */
export type SceneId = "A-architecture" | "B-studio" | "C-portrait" | "D-graphics" | "E-fx";

export interface MotionCode {
  id: number;
  code: string; // e.g. "/orbitshot"
  slug: string; // e.g. "orbitshot" (used for filenames: orbitshot.mp4)
  name: string;
  category: CategoryId;
  description: string;
  /** Sentence fragment used by the expanded production prompt. */
  prompt: string;
  useCases: UseCase[];
  engine: Engine;
  scene: SceneId;
  /** True when the 2D preview is a stylized/approximate demonstration. */
  stylized?: boolean;
}

export interface Category {
  id: CategoryId;
  index: number;
  name: string;
  icon: string; // lucide icon name, resolved in components/CategoryIcon.tsx
  description: string;
}

export const CATEGORIES: Category[] = [
  { id: "camera", index: 1, name: "Camera Moves", icon: "Video", description: "Physical camera movement through space: orbits, cranes, dollies and pans." },
  { id: "product", index: 2, name: "Product Motion", icon: "Box", description: "Hero-object motion for e-commerce, packshots and product launches." },
  { id: "cinematic", index: 3, name: "Cinematic Effects", icon: "Clapperboard", description: "Time, light and atmosphere treatments that add film language." },
  { id: "portrait", index: 4, name: "Portrait & Character", icon: "User", description: "Subtle human performance: expressions, glances, gestures and entrances." },
  { id: "transform", index: 5, name: "Transform & Morph", icon: "Shuffle", description: "One state becoming another: morphs, dissolves, eras and seasons." },
  { id: "elements", index: 6, name: "Elements & FX", icon: "Flame", description: "Fire, water, smoke, ice, sand, sparks, lightning and other natural forces." },
  { id: "social", index: 7, name: "Social & Marketing", icon: "Megaphone", description: "Motion graphics for ads, reels and landing pages: text, prices, stats, CTAs." },
  { id: "scifi", index: 8, name: "Sci-Fi & Fantasy", icon: "Sparkles", description: "Teleports, portals, holograms, force fields and other otherworldly energy." },
  { id: "food", index: 9, name: "Food & Product Dynamic", icon: "UtensilsCrossed", description: "Appetite appeal: pours, drizzles, steam, sizzle and splashes." },
  { id: "environment", index: 10, name: "Environment & Establishing", icon: "Mountain", description: "Establishing shots and living environments: time of day, weather, skylines." },
];

type Row = [number, string, string, string, string, UseCase[], Engine?, boolean?];

const A: UseCase = "architecture";
const P: UseCase = "product";
const M: UseCase = "marketing";
const C: UseCase = "cinematic";

const ROWS: Record<CategoryId, Row[]> = {
  camera: [
    [1, "dollyzoom", "Dolly Zoom", "Camera pulls back while the lens zooms in, so the subject holds size and the background stretches — the 'Vertigo' effect.", "a dolly zoom where the camera physically moves backward while the focal length increases, keeping the subject the same size while the background perspective stretches dramatically", [A, C], "arch3d"],
    [2, "orbitshot", "Orbit Shot", "Camera travels in an arc around the subject while staying locked on it.", "a smooth camera orbit around the subject, keeping it centered and in focus as the background parallax reveals its full form", [A, P, C], "arch3d"],
    [3, "craneup", "Crane Up", "Camera rises vertically from ground level to reveal the subject and its surroundings.", "a crane-up move where the camera rises vertically from eye level to an elevated vantage point, progressively revealing the subject and its surroundings", [A, C], "arch3d"],
    [4, "droneswoop", "Drone Swoop", "High aerial approach that dives down and sweeps toward the subject.", "an aerial drone swoop that starts high and wide, then descends in a sweeping curve toward the subject", [A, C], "arch3d"],
    [5, "handheldwalk", "Handheld Walk", "Walking handheld camera with natural bob, sway and micro-shake.", "a handheld walking shot with natural footstep bob, gentle sway and subtle micro-shake, as if filmed by an operator walking forward", [A, C], "arch3d"],
    [6, "rackfocus", "Rack Focus", "Focus shifts from a foreground element to the background subject.", "a rack focus that shifts sharp focus from a foreground element to the main subject in the background, with natural lens bokeh", [A, P, C], "arch3d"],
    [7, "whippan", "Whip Pan", "Very fast horizontal pan with motion blur between two framings.", "a fast whip pan with strong horizontal motion blur that snaps from one framing to the next", [A, C, M], "arch3d"],
    [8, "pushin", "Push In", "Camera physically moves forward toward the subject.", "a slow, steady push-in where the camera physically travels toward the subject, increasing intimacy and emphasis", [A, P, C], "arch3d"],
    [9, "pulloutreveal", "Pull-Out Reveal", "Starts tight on a detail, then pulls back to reveal the full scene.", "a pull-out reveal that begins tight on a detail and smoothly travels backward to reveal the full subject and its context", [A, P, C], "arch3d"],
    [10, "trackingshot", "Tracking Shot", "Camera moves alongside and follows a moving subject.", "a lateral tracking shot where the camera moves parallel to a moving subject, keeping pace and framing it consistently", [A, C], "arch3d"],
  ],
  product: [
    [11, "360spin", "360 Spin", "Product rotates a full turn on its vertical axis on a turntable.", "a clean 360-degree turntable spin of the product on its vertical axis under soft studio lighting", [P, M], "studio3d"],
    [12, "explodeanimate", "Explode Animate", "Product separates into its component parts in an exploded view.", "an exploded-view animation where the product's components separate outward along clean axes, then hold", [P, M], "studio3d"],
    [13, "floatassemble", "Float Assemble", "Floating parts drift in and assemble into the finished product.", "floating components drift in from around the frame and assemble precisely into the finished product", [P, M], "studio3d"],
    [14, "rotatereveal", "Rotate Reveal", "Product rotates out of shadow into light to reveal its hero side.", "the product rotates slowly from shadow into a key light, revealing its hero face", [P, M], "studio3d"],
    [15, "packshotreveal", "Packshot Reveal", "Product rises into a final hero packshot composition with a settle.", "a hero packshot reveal where the product rises into its final centered composition and settles with a soft bounce", [P, M], "studio3d"],
    [16, "unboxmotion", "Unbox Motion", "Box lid lifts away and the product emerges from inside.", "an unboxing motion where the lid lifts off and the product rises out of the box", [P, M], "studio3d"],
    [17, "hovertilt", "Hover Tilt", "Product floats and gently tilts as if levitating.", "the product hovers just above the surface, gently bobbing and tilting with a soft shadow beneath", [P, M], "studio3d"],
    [18, "dropimpact", "Drop Impact", "Product drops from above and lands with a bounce and impact.", "the product drops into frame and lands with a weighty impact, small bounce and settling shadow", [P, M], "studio3d"],
    [19, "assemblysequence", "Assembly Sequence", "Parts attach one at a time in a step-by-step build.", "a step-by-step assembly sequence where each component snaps into place one after another", [P, M], "studio3d"],
    [20, "zoomintodetail", "Zoom Into Detail", "Camera pushes from full product to a macro detail.", "the camera pushes from a full product view into a macro close-up of a key detail", [P, M], "studio3d"],
  ],
  cinematic: [
    [21, "slowmotion", "Slow Motion", "Action slows dramatically, emphasising motion and detail.", "dramatic slow motion that stretches the action and reveals fine detail in movement", [C, P, M], "canvas2d"],
    [22, "timelapse", "Timelapse", "Time is compressed: shadows sweep, sky and light change quickly.", "a timelapse where time is compressed, shadows sweep across the scene and the sky changes quickly", [A, C], "canvas2d"],
    [23, "lightsweep", "Light Sweep", "A band of light glides across the surface of the subject.", "a soft band of light sweeps across the surface of the subject, highlighting form and material", [A, P, C], "canvas2d"],
    [24, "lensflarepass", "Lens Flare Pass", "A light source passes the lens creating a flare and streak.", "a natural anamorphic lens flare passes across frame as the light source crosses the lens", [C, M], "canvas2d"],
    [25, "rainfall", "Rainfall", "Rain falls through the scene with streaks and surface ripples.", "rain falls steadily through the scene with visible streaks and ripples forming on wet surfaces", [A, C], "canvas2d"],
    [26, "goldenhourfade", "Golden Hour Fade", "Light warms into low, golden late-afternoon tones.", "the light gradually warms into a low golden-hour glow with long soft shadows", [A, C, P], "canvas2d"],
    [27, "fogroll", "Fog Roll", "Low fog rolls in and drifts across the scene.", "low fog rolls in and drifts slowly across the ground, adding depth and mood", [A, C], "canvas2d"],
    [28, "dustparticles", "Dust Particles", "Fine dust motes float through a beam of light.", "fine dust particles float and catch the light in a visible sunbeam", [C, P], "canvas2d"],
    [29, "bokehshift", "Bokeh Shift", "Out-of-focus light orbs drift and shift behind the subject.", "soft out-of-focus bokeh lights drift and shift behind the subject", [C, P, M], "canvas2d"],
    [30, "silhouettereveal", "Silhouette Reveal", "Subject starts as a dark silhouette, then light reveals detail.", "the subject begins as a dark silhouette against a bright background, then light rises to reveal detail", [C, P], "canvas2d"],
  ],
  portrait: [
    [31, "blinktosmile", "Blink to Smile", "Subject blinks naturally, then breaks into a warm smile.", "the subject blinks naturally and then breaks into a warm, genuine smile", [M, C], "canvas2d", true],
    [32, "talkinghead", "Talking Head", "Subject speaks to camera with natural mouth and head motion.", "the subject speaks directly to camera with natural lip movement, small head motion and occasional blinks", [M], "canvas2d", true],
    [33, "hairwindblow", "Hair Wind Blow", "Hair moves and flows in a gentle breeze.", "the subject's hair flows naturally in a gentle breeze", [M, C], "canvas2d", true],
    [34, "walkintoframe", "Walk Into Frame", "Subject walks in from the side and stops at center.", "the subject walks into frame from the side and comes to a natural stop at center", [M, C], "canvas2d", true],
    [35, "turntocamera", "Turn to Camera", "Subject turns from profile to face the camera.", "the subject turns their head from profile to face the camera directly", [M, C], "canvas2d", true],
    [36, "expressionshift", "Expression Shift", "Expression changes from neutral to surprised to pleased.", "the subject's expression shifts naturally from neutral to curious to pleased", [M, C], "canvas2d", true],
    [37, "standupreveal", "Stand-Up Reveal", "Seated subject stands up into a confident full pose.", "the seated subject stands up smoothly into a confident pose", [M, C], "canvas2d", true],
    [38, "laughreaction", "Laugh Reaction", "Subject reacts with an authentic laugh and head tilt back.", "the subject reacts with an authentic laugh, eyes squinting and head tilting back slightly", [M], "canvas2d", true],
    [39, "confidentnod", "Confident Nod", "Subject gives a small, assured nod to camera.", "the subject gives a small, confident nod toward the camera", [M], "canvas2d", true],
    [40, "glanceaway", "Glance Away", "Subject looks at camera, then glances off to the side.", "the subject holds eye contact, then glances thoughtfully away to the side", [M, C], "canvas2d", true],
  ],
  transform: [
    [41, "morphinto", "Morph Into", "One shape fluidly morphs into a different object.", "the subject fluidly morphs into a different object with a seamless shape transition", [M, C], "canvas2d"],
    [42, "materialize", "Materialize", "Subject assembles out of particles into a solid form.", "the subject materializes out of glowing particles that converge into solid form", [M, P], "canvas2d"],
    [43, "dissolveaway", "Dissolve Away", "Subject disintegrates into particles that drift off.", "the subject dissolves away into particles that drift off on the air", [M, C], "canvas2d"],
    [44, "shapeshift", "Shape Shift", "Geometric form cycles through different shapes.", "a geometric form shape-shifts smoothly through several different shapes", [M], "canvas2d"],
    [45, "colorshift", "Color Shift", "Colour palette transitions smoothly through hues.", "the color palette shifts smoothly from one hue family to another while form stays constant", [M, P], "canvas2d"],
    [46, "agemorph", "Age Morph", "Subject ages from young to old across the shot.", "the subject gradually ages from youthful to elderly with continuous, natural changes", [M, C], "canvas2d", true],
    [47, "nighttoday", "Night to Day", "Scene transitions from night to daylight.", "the scene transitions from deep night to bright daylight as the sky brightens and lights switch off", [A, C], "canvas2d"],
    [48, "seasonmorph", "Season Morph", "Scene changes through the seasons.", "the same scene morphs through the seasons: spring blossom, summer green, autumn gold and winter snow", [A, C], "canvas2d"],
    [49, "sketchtoreal", "Sketch to Real", "Line sketch fills in to a fully rendered image.", "a hand-drawn line sketch progressively fills in and becomes a fully rendered, realistic image", [A, P, M], "canvas2d"],
    [50, "blackwhitetocolor", "B&W to Color", "Monochrome image blooms into full colour.", "the image begins in black and white and color spreads in until it is fully saturated", [C, M], "canvas2d"],
  ],
  elements: [
    [51, "fireignite", "Fire Ignite", "Flames ignite from a spark and grow.", "flames ignite from a single spark and grow into a steady, realistic fire", [C, M], "canvas2d"],
    [52, "watersplash", "Water Splash", "Object hits water creating a splash crown and droplets.", "an object hits water, creating a splash crown and scattering droplets", [P, C], "canvas2d"],
    [53, "smokeswirl", "Smoke Swirl", "Wisps of smoke rise and swirl.", "soft wisps of smoke rise and swirl gracefully through the frame", [C, P], "canvas2d"],
    [54, "iceform", "Ice Form", "Frost and ice crystals spread across a surface.", "frost and ice crystals form and spread across the surface", [P, C], "canvas2d"],
    [55, "sandshift", "Sand Shift", "Sand grains slide and pour, reshaping a dune.", "fine sand grains slide and pour, reshaping the surface", [C, P], "canvas2d"],
    [56, "sparkburst", "Spark Burst", "Sparks explode outward and fall with gravity.", "a burst of bright sparks explodes outward and falls with gravity", [M, C], "canvas2d"],
    [57, "lightningflash", "Lightning Flash", "Lightning strikes and briefly illuminates the scene.", "a lightning bolt strikes, briefly illuminating the entire scene", [C], "canvas2d"],
    [58, "windgust", "Wind Gust", "A sudden gust bends trees and sends leaves flying.", "a sudden gust of wind bends trees and grass and sends loose leaves flying", [A, C], "arch3d"],
    [59, "bubblerise", "Bubble Rise", "Bubbles rise and wobble through liquid.", "bubbles rise and wobble upward through clear liquid", [P, C], "canvas2d"],
    [60, "crystalgrow", "Crystal Grow", "Crystals grow outward in faceted spikes.", "faceted crystals grow outward from a central point", [M, C], "canvas2d"],
  ],
  social: [
    [61, "textrevealmotion", "Text Reveal", "Headline text reveals line by line with motion.", "headline text reveals word by word with smooth upward motion", [M], "canvas2d"],
    [62, "logoformmotion", "Logo Form", "Logo draws and forms from strokes.", "the logo forms from animated strokes that draw on and fill in", [M], "canvas2d"],
    [63, "parallaxlayers", "Parallax Layers", "Layered elements move at different speeds to create depth.", "layered foreground, midground and background elements move at different speeds, creating parallax depth", [M, A], "canvas2d"],
    [64, "carouselswipe", "Carousel Swipe", "Cards swipe horizontally like a social carousel.", "cards swipe horizontally one after another like a social media carousel", [M], "canvas2d"],
    [65, "countdownmotion", "Countdown", "Numbers count down with punchy transitions.", "a bold countdown where numbers tick down with punchy scale transitions", [M], "canvas2d"],
    [66, "priceflip", "Price Flip", "Old price flips over to reveal a new price.", "the old price flips over like a split-flap display to reveal the new offer price", [M, P], "canvas2d"],
    [67, "beforeaftermorph", "Before/After Morph", "A wipe divider reveals before and after states.", "a moving divider wipes across the frame comparing the before and after states", [M, A, P], "canvas2d"],
    [68, "statboost", "Stat Boost", "Numbers and bars count up to a highlighted statistic.", "a key statistic counts up while a bar chart grows to its final value", [M], "canvas2d"],
    [69, "reviewpopup", "Review Popup", "Star-rating review cards pop in.", "customer review cards with star ratings pop into frame one by one", [M], "canvas2d"],
    [70, "ctapulse", "CTA Pulse", "Call-to-action button pulses to draw attention.", "a call-to-action button pulses with a soft glow ring to draw attention", [M], "canvas2d"],
  ],
  scifi: [
    [71, "teleportfx", "Teleport FX", "Subject beams out in a column of light and reappears.", "the subject teleports out in a shimmering column of light and rematerializes in a new position", [C, M], "canvas2d"],
    [72, "energypulse", "Energy Pulse", "Shockwave rings of energy pulse outward.", "rings of glowing energy pulse outward from a central core", [C, M], "canvas2d"],
    [73, "portalopen", "Portal Open", "A swirling portal opens in space.", "a swirling circular portal tears open in mid-air, revealing another world", [C], "canvas2d"],
    [74, "holoactivate", "Holo Activate", "Hologram flickers on with scan lines.", "a holographic projection flickers on with scan lines and a cool blue glow", [C, M, P], "canvas2d"],
    [75, "forcefieldup", "Force Field Up", "A hexagonal energy dome rises around the subject.", "a translucent hexagonal force field dome rises and seals around the subject", [C], "canvas2d"],
    [76, "timewarp", "Time Warp", "Space bends radially as time accelerates.", "space bends and streaks radially as time warps and accelerates", [C], "canvas2d"],
    [77, "gravityflip", "Gravity Flip", "Objects lift off and float upward as gravity reverses.", "gravity reverses and objects lift off the ground, floating upward", [C, M], "canvas2d"],
    [78, "dimensionshift", "Dimension Shift", "Scene glitches and slices into another dimension.", "the scene glitches and slices apart, shifting into an alternate dimension", [C], "canvas2d"],
    [79, "powerup", "Power Up", "Aura charges up around the subject with rising energy.", "an energy aura charges up around the subject with rising particles and a bright burst", [C], "canvas2d"],
    [80, "scanlinereveal", "Scanline Reveal", "A scanning line reveals the subject as it passes.", "a bright scanning line sweeps across frame, revealing the subject as it passes", [C, M, P], "canvas2d"],
  ],
  food: [
    [81, "pourmotion", "Pour Motion", "Liquid pours in a smooth stream and fills a glass.", "liquid pours in a smooth glossy stream and fills the glass", [P, M], "canvas2d"],
    [82, "drizzledrop", "Drizzle Drop", "Sauce or honey drizzles in a thin ribbon.", "a thin ribbon of glossy sauce drizzles down and pools", [P, M], "canvas2d"],
    [83, "steamrise", "Steam Rise", "Wisps of steam rise from hot food.", "delicate wisps of steam rise from the hot food", [P, M], "canvas2d"],
    [84, "sizzleaction", "Sizzle Action", "Food sizzles with popping oil and heat shimmer.", "the food sizzles in the pan with popping oil droplets and heat shimmer", [P, M], "canvas2d"],
    [85, "bitereveal", "Bite Reveal", "A bite is taken, revealing the inside.", "a bite is taken from the food, revealing its layered interior", [P, M], "canvas2d"],
    [86, "splashcatch", "Splash Catch", "Ingredient drops into liquid with a frozen splash.", "an ingredient drops into liquid, the splash caught in crisp high-speed detail", [P, M], "canvas2d"],
    [87, "mixswirl", "Mix Swirl", "Ingredients swirl together in a bowl.", "ingredients swirl and fold together in a smooth spiral", [P, M], "canvas2d"],
    [88, "flipflame", "Flip Flame", "Pan flip with a flash of flame.", "food is tossed in the pan as a burst of flame flares up", [P, M], "canvas2d"],
    [89, "garnishdrop", "Garnish Drop", "Garnish falls and lands on the dish.", "fresh garnish falls gently and lands on the finished dish", [P, M], "canvas2d"],
    [90, "packagingpeel", "Packaging Peel", "Wrapper peels back to reveal the product.", "the packaging wrapper peels back smoothly to reveal the product inside", [P, M], "canvas2d"],
  ],
  environment: [
    [91, "daytonight", "Day to Night", "Sunlight fades to night and building lights switch on.", "sunlight gradually fades into night while the building's interior and exterior lights switch on", [A, C], "arch3d"],
    [92, "weatherchange", "Weather Change", "Clear sky clouds over into overcast rain.", "the weather shifts from clear skies to overcast clouds and light rain", [A, C], "arch3d"],
    [93, "seasonalpan", "Seasonal Pan", "Camera pans while the season changes across the frame.", "a slow lateral pan across the landscape while the seasons transition across the frame", [A, C], "canvas2d"],
    [94, "cloudstimelapse", "Clouds Timelapse", "Clouds race across the sky at accelerated speed.", "clouds move visibly across the sky at accelerated timelapse speed while the ground stays still", [A, C], "arch3d"],
    [95, "citylightson", "City Lights On", "Windows and street lights switch on at dusk.", "at dusk, windows and street lights switch on one by one", [A, C], "arch3d"],
    [96, "sunriseopen", "Sunrise Open", "Sun rises over the horizon, warming the scene.", "the sun rises over the horizon, washing the scene in warm early light", [A, C], "arch3d"],
    [97, "oceanwave", "Ocean Wave", "Waves roll in and break on the shore.", "ocean waves roll in, break and wash up the shore", [A, C], "canvas2d"],
    [98, "forestbreeze", "Forest Breeze", "Trees, branches and leaves sway in a gentle wind.", "trees, branches and leaves sway realistically in a gentle breeze", [A, C], "arch3d"],
    [99, "skylinepan", "Skyline Pan", "Camera pans slowly across a skyline.", "a slow, steady pan across the skyline", [A, C], "arch3d"],
    [100, "horizonglow", "Horizon Glow", "Horizon glows as the sun sits just below it.", "the horizon glows with warm light as the sun hovers just below it", [A, C], "arch3d"],
  ],
};

const sceneFor = (cat: CategoryId, engine: Engine): SceneId => {
  if (engine === "arch3d") return "A-architecture";
  if (engine === "studio3d") return "B-studio";
  if (cat === "portrait") return "C-portrait";
  if (cat === "social") return "D-graphics";
  return "E-fx";
};

export const CODES: MotionCode[] = (Object.keys(ROWS) as CategoryId[]).flatMap((cat) =>
  ROWS[cat].map(([id, slug, name, description, prompt, useCases, engine = "canvas2d", stylized]) => ({
    id,
    code: `/${slug}`,
    slug,
    name,
    category: cat,
    description,
    prompt,
    useCases,
    engine,
    scene: sceneFor(cat, engine),
    stylized,
  })),
).sort((a, b) => a.id - b.id);

export const CODE_BY_SLUG: Record<string, MotionCode> = Object.fromEntries(CODES.map((c) => [c.slug, c]));
export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;

export const USE_CASE_LABEL: Record<UseCase, string> = {
  architecture: "Architecture",
  product: "Product",
  marketing: "Marketing",
  cinematic: "Cinematic",
};

export function previewTypeLabel(engine: Engine): "3D Simulation" | "2D Demonstration" {
  return engine === "canvas2d" ? "2D Demonstration" : "3D Simulation";
}
