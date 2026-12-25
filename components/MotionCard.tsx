"use client";
import { memo } from "react";
import { Copy, Heart, Maximize2, Pause, Play, Plus, RotateCcw, Wand2 } from "lucide-react";
import { CATEGORY_BY_ID, USE_CASE_LABEL, type MotionCode } from "@/lib/codes";
import { useClock } from "@/lib/hooks/useClock";
import { useInView } from "@/lib/hooks/useInView";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { addToBuilder, toggleFavorite, useFavorites } from "@/lib/storage";
import { fullPromptFor } from "@/lib/prompt";
import { MotionPreview, labelFor } from "./MotionPreview";
import { usePreviewSource } from "./usePreviewSource";
import { copyText, useToast } from "./Toast";
import { useOpenPreview } from "./ModalContext";
import { CategoryIcon } from "./CategoryIcon";

export const PreviewBadge = ({ label, stylized }: { label: string; stylized?: boolean }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/55 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur">
    <span className={`h-1.5 w-1.5 rounded-full ${label === "AI-Generated Example" ? "bg-emerald-400" : label === "3D Simulation" ? "bg-sky-400" : label === "Preview Coming Soon" ? "bg-zinc-400" : "bg-accent"}`} />
    {label}
    {stylized && label !== "AI-Generated Example" && <span className="text-white/60">· stylized</span>}
  </span>
);

function MotionCardInner({ code }: { code: MotionCode }) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>("100px");
  const clock = useClock(!reduced);
  const source = usePreviewSource(code.slug);
  const favs = useFavorites();
  const fav = favs.includes(code.slug);
  const toast = useToast();
  const open = useOpenPreview();
  const cat = CATEGORY_BY_ID[code.category];
  const label = labelFor(code, source);

  const btn = "inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <article ref={ref} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition hover:border-accent/50">
      <div className="relative aspect-video overflow-hidden bg-bg2">
        <MotionPreview code={code} clock={clock} active={inView} source={source} />
        <div className="absolute left-2.5 top-2.5"><PreviewBadge label={label} stylized={code.stylized} /></div>
        <button
          aria-label={fav ? `Remove ${code.code} from favorites` : `Add ${code.code} to favorites`}
          aria-pressed={fav}
          onClick={() => toggleFavorite(code.slug)}
          className={`${btn} absolute right-2.5 top-2.5`}
        >
          <Heart className={`h-4 w-4 ${fav ? "fill-accent text-accent" : ""}`} />
        </button>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/60 to-transparent p-2.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button aria-label={clock.playing ? "Pause preview" : "Play preview"} onClick={() => clock.setPlaying(!clock.playing)} className={btn}>
            {clock.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button aria-label="Replay preview" onClick={() => { clock.reset(); clock.setPlaying(true); }} className={btn}>
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="flex-1" />
          <button aria-label={`Expand ${code.code} preview`} onClick={() => open(code.slug)} className={btn}>
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <button onClick={() => open(code.slug)} className="text-left font-mono text-[15px] font-semibold text-accent hover:underline">{code.code}</button>
          <span className="font-mono text-[11px] text-muted">{String(code.id).padStart(3, "0")}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
          <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" /> {cat.name}
        </div>
        <p className="text-sm leading-relaxed text-fg/85">{code.description}</p>
        <div className="flex flex-wrap gap-1">
          {code.useCases.map((u) => (
            <span key={u} className="rounded-md bg-bg2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">{USE_CASE_LABEL[u]}</span>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          <button onClick={async () => { await copyText(fullPromptFor(code)); toast("Prompt copied. Paste it into your AI video tool."); }} className="chip-btn border-fg bg-fg font-semibold text-bg hover:text-bg"><Wand2 className="h-3.5 w-3.5" /> Copy Prompt</button>
          <button onClick={async () => { await copyText(code.code); toast(`Copied ${code.code}`); }} className="chip-btn"><Copy className="h-3.5 w-3.5" /> Copy Code</button>
          <button
            onClick={() => {
              const r = addToBuilder(code.slug);
              toast(r === "added" ? `${code.code} added to Prompt Builder` : r === "exists" ? "Already in Prompt Builder" : "Prompt Builder holds 3 codes max");
            }}
            className="chip-btn"
            aria-label={`Add ${code.code} to Prompt Builder`}
          >
            <Plus className="h-3.5 w-3.5" /> Add to Builder
          </button>
        </div>
      </div>
    </article>
  );
}
export const MotionCard = memo(MotionCardInner);
