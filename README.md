# AI Motion Library — 100 AI Video Codes

Created by **Shahadat GFX**. Live site: https://shahadatgfx3.github.io/ai-motion-library/

An interactive visual reference and prompt builder for AI video creators working with Google Flow, Kling, Higgsfield, Seedance and similar image-to-video tools. Every one of the 100 codes has its own preview, built to show that specific motion.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # verifies all 100 codes + regenerates the preview manifest, then builds
STATIC_EXPORT=1 npm run build   # optional: fully static site in ./out (no server needed)
```

Deploy on Vercel by importing the repo. No environment variables, backend or paid services are needed.

## What's inside

| Area | Where |
| --- | --- |
| The 100 codes (names, descriptions, prompt fragments, use cases, preview engine) | `lib/codes.ts` |
| Integrity check (exact names, order, no duplicates) | `scripts/verify-codes.mjs` (`npm run verify:codes`) |
| Scene A: architectural 3D scene (building, road, lake, trees, sky, clouds, sun, building lights, rain, leaves, skyline) | `components/three/ArchScene.tsx` |
| Scene B: product studio (separable product parts, turntable, pedestal, box) | `components/three/StudioScene.tsx` |
| Scenes C/D/E: 2D procedural demos (portrait, motion graphics, FX, food, sci-fi, transforms) | `lib/draw/*.ts` |
| Prompt generation (short and expanded, per-platform templates) | `lib/prompt.ts` |
| Favorites, preview metadata, theme, builder selection (LocalStorage) | `lib/storage.ts` |
| Uploaded video files (IndexedDB) | `lib/videoStore.ts` |
| Published previews manifest | `public/previews/manifest.json`, `lib/manifest.ts` |

### Preview types and labels
* **3D Simulation**: real-time Three.js / React Three Fiber with real camera transforms. Examples: `/dollyzoom` changes camera distance and focal length in opposite directions, `/rackfocus` uses depth-of-field with an animated focus target, and `/whippan` adds horizontal motion blur based on pan speed.
* **2D Demonstration**: deterministic canvas animations driven by a shared clock. Portrait codes use a stylized character and are labelled *stylized*.
* **AI-Generated Example**: a real MP4/WebM, either uploaded locally or published with the site.
* **Preview Coming Soon**: shown automatically if a code has no renderer. Currently none.

### Performance
* Three.js is code-split and only downloads when a 3D preview first becomes visible.
* A WebGL slot manager (`lib/glSlots.ts`) keeps at most 8 contexts alive. Off-screen cards release theirs, and a card without a slot shows a "Play 3D preview" button.
* 2D previews only animate while in the viewport (IntersectionObserver). Videos use `preload="none"` until visible.
* `prefers-reduced-motion` starts every preview paused.

## Using your own AI-generated previews

### In the browser (private)
Open any code, then choose **Upload MP4 / WebM** or paste a URL. You can also set the platform and notes. To add many at once, open **Preview Manager** (`/previews`) and drop files named after their code (`orbitshot.mp4`, `dollyzoom.webm`, …).

Uploads are stored in this browser's IndexedDB. They are **not** uploaded anywhere and other visitors can't see them.

### Publishing permanent previews (everyone sees them)
1. Name files after their code, like `orbitshot.mp4`, `dollyzoom.mp4`, `daytonight.mp4` or `forestbreeze.mp4`.
2. Copy them into `public/previews/`.
3. Run `npm run previews:manifest`. It also runs automatically on every build. It writes `public/previews/manifest.json` and keeps any `platform` / `notes` you added by hand:
   ```json
   { "videos": { "orbitshot": { "file": "orbitshot.mp4", "platform": "Kling", "notes": "v2.1, 5s" } } }
   ```
4. Commit and deploy.

For large libraries, host the files on Vercel Blob, Cloudflare R2 or S3 and put the full URL in `file`. The script keeps those entries. Recommended clip format: 5–8 s, H.264 MP4 (or VP9 WebM), about 720p, under roughly 3 MB.

Priority order for each code: your upload → your URL → published file → simulated preview. The modal's **Compare** tab shows the simulated preview and the video side by side.

## Notes
* Slash codes are this library's shorthand. They are not native commands in Google Flow, Kling, Higgsfield or Seedance. The Prompt Builder's expanded output is what you paste into those tools. Duration, aspect ratio and resolution are listed in the prompt as a reminder but are usually set in each platform's own UI.
