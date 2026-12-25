"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Columns2, Copy, Film, Heart, Link as LinkIcon, Maximize, Pause, Play, Plus, Repeat, RotateCcw, Trash2, Upload, Wand2, X } from "lucide-react";
import { CATEGORY_BY_ID, CODES, CODE_BY_SLUG, USE_CASE_LABEL } from "@/lib/codes";
import { useClock } from "@/lib/hooks/useClock";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { addToBuilder, patchCustomPreview, setCustomPreview, toggleFavorite, useFavorites } from "@/lib/storage";
import { deleteVideo, forgetVideoURL, putVideo } from "@/lib/videoStore";
import { fullPromptFor } from "@/lib/prompt";
import { MotionPreview, labelFor } from "./MotionPreview";
import { usePreviewSource } from "./usePreviewSource";
import { PreviewBadge } from "./MotionCard";
import { copyText, useToast } from "./Toast";
import { CategoryIcon } from "./CategoryIcon";

const SPEEDS = [0.25, 0.5, 1, 1.5, 2];
export const PLATFORMS = ["Google Flow", "Kling", "Higgsfield", "Seedance", "Other"];
type View = "preview" | "simulated" | "compare";

export function PreviewModal({ slug, onClose, onNavigate }: { slug: string; onClose: () => void; onNavigate: (s: string) => void }) {
  const code = CODE_BY_SLUG[slug];
  const reduced = useReducedMotion();
  const simClock = useClock(!reduced);
  const vidClock = useClock(!reduced);
  const source = usePreviewSource(slug);
  const favs = useFavorites();
  const toast = useToast();
  const stage = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<View>("preview");
  const [urlDraft, setUrlDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const hasVideo = source.kind !== "simulated";
  const idx = CODES.findIndex((c) => c.slug === slug);

  useEffect(() => {
    setView("preview");
    setUrlDraft("");
    simClock.reset();
    vidClock.reset();
  }, [slug, simClock, vidClock]);

  useEffect(() => {
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) onClose();
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (e.key === "ArrowRight") onNavigate(CODES[(idx + 1) % CODES.length].slug);
      if (e.key === "ArrowLeft") onNavigate(CODES[(idx - 1 + CODES.length) % CODES.length].slug);
      if (e.key === " ") { e.preventDefault(); both((c) => c.setPlaying(!c.playing)); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  });

  const both = (fn: (c: typeof simClock) => void) => { fn(simClock); fn(vidClock); };
  const playing = simClock.playing;
  const cat = CATEGORY_BY_ID[code.category];
  const fav = favs.includes(slug);

  const onUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!/^video\/(mp4|webm)$/.test(file.type) && !/\.(mp4|webm)$/i.test(file.name)) {
      toast("Please choose an MP4 or WebM file");
      return;
    }
    setBusy(true);
    try {
      await putVideo(slug, file);
      forgetVideoURL(slug);
      setCustomPreview(slug, { source: "upload", fileName: file.name, mimeType: file.type, platform: source.meta?.platform, notes: source.meta?.notes, updatedAt: Date.now() });
      setView("preview");
      toast("Video saved in this browser");
    } catch {
      toast("Couldn’t store the video (browser storage may be full)");
    } finally {
      setBusy(false);
    }
  };
  const onSaveUrl = () => {
    const u = urlDraft.trim();
    if (!/^https?:\/\/|^\//.test(u)) { toast("Enter a full https:// URL or /previews/… path"); return; }
    setCustomPreview(slug, { source: "url", url: u, platform: source.meta?.platform, notes: source.meta?.notes, updatedAt: Date.now() });
    deleteVideo(slug).catch(() => {});
    forgetVideoURL(slug);
    setUrlDraft("");
    toast("Video URL set");
  };
  const onRemove = async () => {
    await deleteVideo(slug).catch(() => {});
    forgetVideoURL(slug);
    setCustomPreview(slug, null);
    toast("Custom preview removed");
  };
  const fullscreen = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => toast("Full-screen isn’t available here"));
  };

  const ctrl = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-bg2 px-3 text-sm text-fg transition hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-center bg-black/80 backdrop-blur-sm md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={`${code.code} preview`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-in flex max-h-full w-full max-w-6xl flex-col overflow-hidden border border-line bg-bg md:rounded-2xl">
        {/* top bar */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="font-mono text-lg font-semibold text-accent">{code.code}</span>
          <span className="hidden text-sm text-muted sm:inline">{code.name}</span>
          <span className="hidden items-center gap-1 text-[11px] uppercase tracking-wider text-muted md:flex"><CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />{cat.name}</span>
          <div className="flex-1" />
          <button aria-label="Previous code" className={ctrl} onClick={() => onNavigate(CODES[(idx - 1 + CODES.length) % CODES.length].slug)}><ChevronLeft className="h-4 w-4" /></button>
          <button aria-label="Next code" className={ctrl} onClick={() => onNavigate(CODES[(idx + 1) % CODES.length].slug)}><ChevronRight className="h-4 w-4" /></button>
          <button ref={closeBtn} aria-label="Close preview" className={ctrl} onClick={onClose}><X className="h-4 w-4" /></button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_340px] lg:overflow-hidden">
          {/* stage */}
          <div className="flex min-w-0 flex-col gap-3 p-4 lg:overflow-y-auto">
            <div ref={stage} className={`relative grid gap-2 overflow-hidden rounded-xl bg-black ${view === "compare" ? "sm:grid-cols-2" : ""}`}>
              {view !== "compare" ? (
                <div className="relative aspect-video">
                  <MotionPreview code={code} clock={view === "simulated" || !hasVideo ? simClock : vidClock} active source={source} mode={view === "simulated" ? "simulated" : "auto"} priority />
                  <div className="absolute left-3 top-3"><PreviewBadge label={labelFor(code, source, view === "simulated" ? "simulated" : "auto")} stylized={code.stylized} /></div>
                </div>
              ) : (
                <>
                  <div className="relative aspect-video">
                    <MotionPreview code={code} clock={simClock} active source={source} mode="simulated" priority />
                    <div className="absolute left-3 top-3"><PreviewBadge label={labelFor(code, source, "simulated")} stylized={code.stylized} /></div>
                  </div>
                  <div className="relative aspect-video">
                    <MotionPreview code={code} clock={vidClock} active source={source} />
                    <div className="absolute left-3 top-3"><PreviewBadge label="AI-Generated Example" /></div>
                  </div>
                </>
              )}
            </div>

            {/* playback controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button className={ctrl} onClick={() => both((c) => c.setPlaying(!playing))} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "Pause" : "Play"}
              </button>
              <button className={ctrl} onClick={() => both((c) => { c.reset(); c.setPlaying(true); })} aria-label="Replay"><RotateCcw className="h-4 w-4" /> Replay</button>
              <button className={`${ctrl} ${simClock.loop ? "text-accent" : ""}`} aria-pressed={simClock.loop} onClick={() => both((c) => { c.loop = !c.loop; c.setPlaying(c.playing); })}><Repeat className="h-4 w-4" /> Loop</button>
              <label className="flex items-center gap-2 text-sm text-muted">
                Speed
                <select className="h-9 rounded-lg border border-line bg-bg2 px-2 text-fg" value={simClock.speed} onChange={(e) => both((c) => c.setSpeed(Number(e.target.value)))}>
                  {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
                </select>
              </label>
              <button className={ctrl} onClick={fullscreen}><Maximize className="h-4 w-4" /> Full screen</button>
              <div className="flex-1" />
              {hasVideo && (
                <div className="flex rounded-lg border border-line p-0.5" role="tablist" aria-label="Preview view">
                  {([["preview", "Your video", Film], ["simulated", "Simulated", Play], ["compare", "Compare", Columns2]] as const).map(([v, l, I]) => (
                    <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs ${view === v ? "bg-accent text-black" : "text-muted hover:text-fg"}`}>
                      <I className="h-3.5 w-3.5" />{l}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {code.stylized && <p className="text-xs text-muted">This is a stylized character demonstration of the performance timing, not realistic facial animation. Upload your own AI-generated result to compare.</p>}
          </div>

          {/* side panel */}
          <aside className="flex flex-col gap-5 border-t border-line p-4 lg:overflow-y-auto lg:border-l lg:border-t-0">
            <section>
              <h2 className="text-lg font-semibold text-fg">{code.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-fg/80">{code.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <span className="text-[11px] uppercase tracking-wide text-muted">Best for:</span>
                {code.useCases.map((u) => <span key={u} className="rounded-md bg-bg2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">{USE_CASE_LABEL[u]}</span>)}
              </div>
            </section>
            <section className="flex flex-wrap gap-1.5">
              <button className="chip-btn" onClick={async () => { await copyText(code.code); toast(`Copied ${code.code}`); }}><Copy className="h-3.5 w-3.5" /> Copy Code</button>
              <button className="chip-btn" onClick={async () => { await copyText(fullPromptFor(code)); toast("Full prompt copied"); }}><Wand2 className="h-3.5 w-3.5" /> Copy Full Prompt</button>
              <button className="chip-btn" onClick={() => { const r = addToBuilder(slug); toast(r === "added" ? "Added to Prompt Builder" : r === "exists" ? "Already in Prompt Builder" : "Prompt Builder holds 3 codes max"); }}><Plus className="h-3.5 w-3.5" /> Builder</button>
              <button className="chip-btn" aria-pressed={fav} onClick={() => toggleFavorite(slug)}><Heart className={`h-3.5 w-3.5 ${fav ? "fill-accent text-accent" : ""}`} /> {fav ? "Saved" : "Favorite"}</button>
            </section>
            <section>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Full prompt</h3>
              <p className="rounded-lg border border-line bg-bg2 p-3 font-mono text-xs leading-relaxed text-fg/85">{fullPromptFor(code)}</p>
            </section>

            {/* custom preview management */}
            <section className="rounded-xl border border-line bg-card p-3">
              <h3 className="text-sm font-semibold text-fg">Your preview video</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {source.kind === "upload" && <>Showing your upload <span className="text-fg">{source.meta?.fileName}</span>.</>}
                {source.kind === "url" && <>Showing video from URL.</>}
                {source.kind === "published" && <>Showing the published file <span className="font-mono text-fg">/previews/{slug}</span>.</>}
                {source.kind === "simulated" && <>No video yet — showing the simulated preview.</>}{" "}
                Uploads are stored only in this browser (IndexedDB) and aren’t visible to other visitors.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <label className={`${ctrl} cursor-pointer justify-center ${busy ? "opacity-60" : ""}`}>
                  <Upload className="h-4 w-4" /> {busy ? "Saving…" : "Upload MP4 / WebM"}
                  <input type="file" accept="video/mp4,video/webm,.mp4,.webm" className="sr-only" disabled={busy} onChange={(e) => { onUpload(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                <div className="flex gap-1.5">
                  <input value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} placeholder="https://…/orbitshot.mp4" aria-label="Video URL" className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-bg2 px-2.5 text-sm text-fg placeholder:text-muted/60" />
                  <button className={ctrl} onClick={onSaveUrl} aria-label="Use video URL"><LinkIcon className="h-4 w-4" /></button>
                </div>
                {source.meta && (
                  <>
                    <label className="text-xs text-muted">
                      Generation platform
                      <select className="mt-1 h-9 w-full rounded-lg border border-line bg-bg2 px-2 text-sm text-fg" value={source.meta.platform ?? ""} onChange={(e) => patchCustomPreview(slug, { platform: e.target.value || undefined })}>
                        <option value="">Not specified</option>
                        {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </label>
                    <label className="text-xs text-muted">
                      Notes
                      <textarea key={slug} className="mt-1 w-full rounded-lg border border-line bg-bg2 p-2 text-sm text-fg" rows={2} defaultValue={source.meta.notes} placeholder="Prompt used, seed, settings…" onBlur={(e) => patchCustomPreview(slug, { notes: e.target.value || undefined })} />
                    </label>
                    <button className={`${ctrl} justify-center text-red-300`} onClick={onRemove}><Trash2 className="h-4 w-4" /> Remove custom preview</button>
                  </>
                )}
                {source.kind === "published" && source.platform && <p className="text-xs text-muted">Platform: {source.platform}{source.notes ? ` · ${source.notes}` : ""}</p>}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
