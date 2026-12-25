// Scans public/previews for <code>.mp4|.webm and writes public/previews/manifest.json.
// Existing platform/notes metadata for a file is preserved.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const dir = join(process.cwd(), "public", "previews");
const manifestPath = join(dir, "manifest.json");
const prev = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { videos: {} };
const codes = readFileSync(join(process.cwd(), "lib", "codes.ts"), "utf8");
const valid = new Set([...codes.matchAll(/\[\d+, "([a-z0-9]+)"/g)].map((m) => m[1]));
const videos = {};
const files = existsSync(dir) ? readdirSync(dir) : [];
for (const f of files) {
  const m = f.toLowerCase().match(/^([a-z0-9]+)\.(mp4|webm)$/);
  if (!m) continue;
  if (!valid.has(m[1])) { console.warn(`skip ${f}: no code named /${m[1]}`); continue; }
  // prefer mp4 if both exist
  if (videos[m[1]] && m[2] === "webm") continue;
  videos[m[1]] = { ...(prev.videos?.[m[1]] ?? {}), file: f };
}
// keep remote (URL) entries that were added by hand
for (const [slug, v] of Object.entries(prev.videos ?? {})) if (/^https?:\/\//.test(v.file) && !videos[slug]) videos[slug] = v;
writeFileSync(manifestPath, JSON.stringify({ videos }, null, 2) + "\n");
console.log(`manifest: ${Object.keys(videos).length} published preview(s)`);
