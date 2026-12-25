"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight, Wand2 } from "lucide-react";
import { CATEGORIES, CODES, CODE_BY_SLUG, type CategoryId } from "@/lib/codes";
import { Library } from "@/components/Library";
import { CategoryIcon } from "@/components/CategoryIcon";
import { MotionPreview } from "@/components/MotionPreview";
import { usePreviewSource } from "@/components/usePreviewSource";
import { useClock } from "@/lib/hooks/useClock";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useInView } from "@/lib/hooks/useInView";

const SHOWCASE = ["orbitshot", "dollyzoom", "craneup", "pushin"];

function HeroShowcase() {
  const [i, setI] = useState(0);
  const code = CODE_BY_SLUG[SHOWCASE[i]];
  const reduced = useReducedMotion();
  const clock = useClock(!reduced);
  const source = usePreviewSource(code.slug);
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/40">
      <div className="relative aspect-video">
        <MotionPreview key={code.slug} code={code} clock={clock} active={inView} source={source} />
      </div>
      <div className="flex items-center gap-1.5 border-t border-line p-2.5" role="tablist" aria-label="Compare camera moves">
        {SHOWCASE.map((s, k) => (
          <button key={s} role="tab" aria-selected={k === i} onClick={() => { setI(k); clock.reset(); }} className={`flex-1 rounded-lg px-2 py-1.5 font-mono text-xs transition ${k === i ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}>
            /{s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const pick = useCallback((c: CategoryId | "all") => setCategory(c), []);
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-6 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/60 px-3 py-1 text-xs font-semibold text-accent">
            Created by Shahadat GFX
          </p>
          <p className="mb-4 flex items-center gap-2 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> For Google Flow · Kling · Higgsfield · Seedance
          </p>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            100 AI Video Codes.<br />See Every Motion Before You Generate.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">Pick a camera move, watch the preview, copy the ready prompt, and paste it into your AI video tool.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#library" className="btn-primary">Explore All Codes <ArrowRight className="h-4 w-4" /></a>
            <a href="#how-to-use" className="btn-ghost">How to Use</a>
            <Link href="/prompt-builder" className="btn-ghost"><Wand2 className="h-4 w-4" /> Open Prompt Builder</Link>
          </div>
          <dl className="mt-10 flex gap-10">
            <div><dt className="text-xs uppercase tracking-widest text-muted">Total Codes</dt><dd className="mt-1 text-3xl font-semibold">{CODES.length}</dd></div>
            <div><dt className="text-xs uppercase tracking-widest text-muted">Total Categories</dt><dd className="mt-1 text-3xl font-semibold">{CATEGORIES.length}</dd></div>
            <div><dt className="text-xs uppercase tracking-widest text-muted">3D Simulations</dt><dd className="mt-1 text-3xl font-semibold">{CODES.filter((c) => c.engine !== "canvas2d").length}</dd></div>
          </dl>
        </div>
        <HeroShowcase />
      </section>

      <section id="how-to-use" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-14 sm:px-6">
        <div className="rounded-2xl border border-line bg-card p-5 sm:p-7">
          <h2 className="text-2xl font-semibold tracking-tight">How to use</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">From preview to AI video in 4 easy steps. No confusion for new users.</p>
          <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1", "Choose a motion", "Search or pick a category like Camera Moves or Effects."],
              ["2", "Watch the preview", "See exactly how it moves before spending credits."],
              ["3", "Copy the prompt", "Open the code and copy the full expanded prompt. Add your subject and scene."],
              ["4", "Paste and generate", "Paste into Google Flow, Kling, Higgsfield or Seedance."],
            ].map(([n, title, text]) => (
              <li key={n} className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fg text-sm font-bold text-bg">{n}</span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 rounded-xl border border-line bg-bg2 px-4 py-3 text-sm leading-relaxed text-muted">
            <span className="font-mono font-semibold text-accent">/orbitshot</span> is an easy name inside this library, not a native command in Flow or Kling. Always copy the full expanded prompt for the best result.
          </p>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => { setCategory(c.id); document.getElementById("library")?.scrollIntoView({ behavior: "smooth" }); }}
              aria-pressed={category === c.id}
              className="group flex flex-col gap-2 rounded-2xl border border-line bg-card p-4 text-left transition hover:border-accent/60 aria-pressed:border-accent"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-accent"><CategoryIcon name={c.icon} className="h-4.5 w-4.5 h-[18px] w-[18px]" /></span>
                <span className="font-mono text-[11px] text-muted">{String(c.index).padStart(2, "0")}</span>
              </div>
              <span className="text-sm font-semibold">{c.name}</span>
              <span className="text-xs leading-relaxed text-muted">{c.description}</span>
            </button>
          ))}
        </div>
      </section>

      <Library category={category} onCategory={pick} />
    </>
  );
}
