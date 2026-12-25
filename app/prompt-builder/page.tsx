"use client";
import { useMemo, useState } from "react";
import { Copy, Info, Search, X } from "lucide-react";
import { CATEGORIES, CODES, CODE_BY_SLUG, type MotionCode } from "@/lib/codes";
import {
  DEFAULT_OPTIONS, SUBJECT_PRESETS, expandedPrompt, shortPrompt,
  type Aspect, type BuilderOptions, type Duration, type Lighting, type Movement, type Platform, type Resolution, type Speed, type SubjectKind, type Wind,
} from "@/lib/prompt";
import { setBuilderSelection, useBuilderSelection } from "@/lib/storage";
import { matches } from "@/components/Library";
import { MotionPreview } from "@/components/MotionPreview";
import { usePreviewSource } from "@/components/usePreviewSource";
import { useClock } from "@/lib/hooks/useClock";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { copyText, useToast } from "@/components/Toast";

function Seg<T extends string | number>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={String(o)} type="button" className="seg" aria-pressed={value === o} onClick={() => onChange(o)}>
            {typeof o === "number" ? `${o} seconds` : o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function MiniPreview({ code, onRemove }: { code: MotionCode; onRemove: () => void }) {
  const reduced = useReducedMotion();
  const clock = useClock(!reduced);
  const source = usePreviewSource(code.slug);
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="relative aspect-video"><MotionPreview code={code} clock={clock} active source={source} /></div>
      <div className="flex items-center justify-between px-3 py-2">
        <span className="font-mono text-sm text-accent">{code.code}</span>
        <button aria-label={`Remove ${code.code}`} onClick={onRemove} className="grid h-7 w-7 place-items-center rounded-md text-muted hover:text-fg"><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export default function PromptBuilderPage() {
  const selected = useBuilderSelection();
  const [o, setO] = useState<BuilderOptions>(DEFAULT_OPTIONS);
  const [q, setQ] = useState("");
  const toast = useToast();
  const set = <K extends keyof BuilderOptions>(k: K) => (v: BuilderOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const valid = selected.filter((s) => CODE_BY_SLUG[s]);
  const short = useMemo(() => (valid.length ? shortPrompt(valid, o) : ""), [valid, o]);
  const long = useMemo(() => expandedPrompt(valid, o), [valid, o]);
  const toggle = (slug: string) => {
    if (valid.includes(slug)) setBuilderSelection(valid.filter((s) => s !== slug));
    else if (valid.length >= 3) toast("You can combine up to 3 codes");
    else setBuilderSelection([...valid, slug]);
  };
  const list = CODES.filter((c) => matches(c, q));

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Prompt Builder</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">Combine up to three motion codes, tune the modifiers, and get a short code prompt plus an expanded production prompt formatted for your platform.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* picker */}
        <aside className="rounded-2xl border border-line bg-bg2 p-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a code…" aria-label="Find a code" className="h-10 w-full rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-fg placeholder:text-muted/70 focus:border-accent/60 focus:outline-none" />
          </div>
          <p className="mt-2 px-1 text-xs text-muted">{valid.length}/3 selected</p>
          <div className="mt-2 max-h-80 overflow-y-auto pr-1 lg:max-h-[calc(100vh-13rem)]">
            {CATEGORIES.map((cat) => {
              const items = list.filter((c) => c.category === cat.id);
              if (!items.length) return null;
              return (
                <div key={cat.id} className="mb-3">
                  <h3 className="sticky top-0 bg-bg2 px-1 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{cat.name}</h3>
                  {items.map((c) => {
                    const on = valid.includes(c.slug);
                    return (
                      <label key={c.slug} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition ${on ? "bg-accent/15 text-accent" : "text-fg/85 hover:bg-card"}`}>
                        <input type="checkbox" checked={on} onChange={() => toggle(c.slug)} className="accent-[rgb(var(--accent))]" disabled={!on && valid.length >= 3} />
                        <span className="font-mono">{c.code}</span>
                        <span className="ml-auto truncate text-[11px] text-muted">{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-8">
          {/* selected previews */}
          <section>
            {valid.length ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {valid.map((s) => <MiniPreview key={s} code={CODE_BY_SLUG[s]} onRemove={() => toggle(s)} />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">Pick up to 3 codes from the list — for example /orbitshot, /lightsweep and /forestbreeze.</div>
            )}
          </section>

          {/* modifiers */}
          <section className="grid gap-5 rounded-2xl border border-line bg-card p-5 md:grid-cols-2">
            <Seg label="Camera speed" options={["Slow", "Normal", "Fast"] as Speed[]} value={o.speed} onChange={set("speed")} />
            <Seg label="Camera movement" options={["Static", "Smooth cinematic", "Dynamic", "Handheld"] as Movement[]} value={o.movement} onChange={set("movement")} />
            <Seg label="Wind intensity" options={["None", "Gentle", "Moderate", "Strong"] as Wind[]} value={o.wind} onChange={set("wind")} />
            <Seg label="Lighting" options={["Daylight", "Golden hour", "Sunset", "Night"] as Lighting[]} value={o.lighting} onChange={set("lighting")} />
            <Seg label="Duration" options={[5, 8, 10, 15] as Duration[]} value={o.duration} onChange={set("duration")} />
            <Seg label="Resolution" options={["1080p", "4K target"] as Resolution[]} value={o.resolution} onChange={set("resolution")} />
            <Seg label="Aspect ratio" options={["16:9", "9:16", "1:1", "4:5"] as Aspect[]} value={o.aspect} onChange={set("aspect")} />
            <Seg label="Output platform" options={["Google Flow", "Kling", "Higgsfield", "Seedance", "Generic AI video"] as Platform[]} value={o.platform} onChange={set("platform")} />
            <fieldset className="md:col-span-2">
              <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Subject</legend>
              <div className="flex flex-wrap gap-1.5">
                {(["architecture", "product", "portrait", "food", "custom"] as SubjectKind[]).map((k) => (
                  <button key={k} type="button" className="seg capitalize" aria-pressed={o.subjectKind === k} onClick={() => setO((p) => ({ ...p, subjectKind: k, subject: k === "custom" ? p.subject : SUBJECT_PRESETS[k] }))}>{k}</button>
                ))}
              </div>
              <input value={o.subject} onChange={(e) => set("subject")(e.target.value)} aria-label="Describe your subject" className="mt-2 h-10 w-full rounded-lg border border-line bg-bg2 px-3 text-sm text-fg focus:border-accent/60 focus:outline-none" />
            </fieldset>
          </section>

          {/* outputs */}
          <section className="grid gap-4">
            <Output title="Output A — Short code prompt" text={short} onCopy={async () => { await copyText(short); toast("Short prompt copied"); }} mono />
            <Output title={`Output B — Expanded production prompt · ${o.platform}`} text={long} onCopy={async () => { await copyText(long); toast("Expanded prompt copied"); }} />
            <p className="flex gap-2 rounded-xl border border-line bg-bg2 p-3 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              Slash codes are this library’s shorthand. They aren’t built-in commands in Google Flow, Kling, Higgsfield or Seedance, so paste the expanded prompt into those tools. Duration, aspect ratio and resolution are usually set in each platform’s own settings, and the prompt lists them as a reminder.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Output({ title, text, onCopy, mono }: { title: string; text: string; onCopy: () => void; mono?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</h2>
        <button className="chip-btn" onClick={onCopy} disabled={!text}><Copy className="h-3.5 w-3.5" /> Copy</button>
      </div>
      <pre className={`whitespace-pre-wrap break-words p-4 text-sm leading-relaxed text-fg/90 ${mono ? "font-mono text-accent" : "font-sans"}`}>{text || "Select at least one code to generate a prompt."}</pre>
    </div>
  );
}
