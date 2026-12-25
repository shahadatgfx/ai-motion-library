// Verifies lib/codes.ts contains exactly the 100 specified codes, in order, with no duplicates.
import { readFileSync } from "node:fs";
const EXPECTED = `dollyzoom orbitshot craneup droneswoop handheldwalk rackfocus whippan pushin pulloutreveal trackingshot
360spin explodeanimate floatassemble rotatereveal packshotreveal unboxmotion hovertilt dropimpact assemblysequence zoomintodetail
slowmotion timelapse lightsweep lensflarepass rainfall goldenhourfade fogroll dustparticles bokehshift silhouettereveal
blinktosmile talkinghead hairwindblow walkintoframe turntocamera expressionshift standupreveal laughreaction confidentnod glanceaway
morphinto materialize dissolveaway shapeshift colorshift agemorph nighttoday seasonmorph sketchtoreal blackwhitetocolor
fireignite watersplash smokeswirl iceform sandshift sparkburst lightningflash windgust bubblerise crystalgrow
textrevealmotion logoformmotion parallaxlayers carouselswipe countdownmotion priceflip beforeaftermorph statboost reviewpopup ctapulse
teleportfx energypulse portalopen holoactivate forcefieldup timewarp gravityflip dimensionshift powerup scanlinereveal
pourmotion drizzledrop steamrise sizzleaction bitereveal splashcatch mixswirl flipflame garnishdrop packagingpeel
daytonight weatherchange seasonalpan cloudstimelapse citylightson sunriseopen oceanwave forestbreeze skylinepan horizonglow`.split(/\s+/);
const src = readFileSync(new URL("../lib/codes.ts", import.meta.url), "utf8");
const found = [...src.matchAll(/\[(\d+), "([a-z0-9]+)"/g)].map((m) => [Number(m[1]), m[2]]);
const errors = [];
if (found.length !== 100) errors.push(`Expected 100 entries, found ${found.length}`);
const ids = new Set(), slugs = new Set();
found.forEach(([id, slug]) => {
  if (ids.has(id)) errors.push(`Duplicate id ${id}`);
  if (slugs.has(slug)) errors.push(`Duplicate slug ${slug}`);
  ids.add(id); slugs.add(slug);
  if (EXPECTED[id - 1] !== slug) errors.push(`#${id}: expected /${EXPECTED[id - 1]}, got /${slug}`);
});
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("OK — 100 codes, unique ids, names match spec exactly.");
