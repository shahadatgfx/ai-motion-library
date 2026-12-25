"use client";
import { useEffect, useMemo, useState } from "react";
import { Heart, Search, X } from "lucide-react";
import { CATEGORIES, CODES, USE_CASE_LABEL, type CategoryId, type MotionCode, type UseCase } from "@/lib/codes";
import { useFavorites } from "@/lib/storage";
import { MotionCard } from "./MotionCard";
import { CategoryIcon } from "./CategoryIcon";

export function matches(c: MotionCode, q: string) {
  if (!q) return true;
  const hay = `${c.code} ${c.name} ${c.description} ${CATEGORIES.find((k) => k.id === c.category)?.name} ${c.useCases.join(" ")}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w.replace(/^\//, "")));
}

export function Library({ category, onCategory }: { category: CategoryId | "all"; onCategory: (c: CategoryId | "all") => void }) {
  const [q, setQ] = useState("");
  const [use, setUse] = useState<UseCase | null>(null);
  const [favOnly, setFavOnly] = useState(false);
  const favs = useFavorites();

  // allow deep links like /#library?q=orbit or /?category=camera
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("category");
    if (c && CATEGORIES.some((k) => k.id === c)) onCategory(c as CategoryId);
    const qq = p.get("q");
    if (qq) setQ(qq);
  }, [onCategory]);

  const list = useMemo(
    () => CODES.filter((c) => (category === "all" || c.category === category) && (!use || c.useCases.includes(use)) && (!favOnly || favs.includes(c.slug)) && matches(c, q)),
    [category, use, favOnly, favs, q],
  );

  return (
    <section id="library" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-16 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Motion Library</h2>
          <p className="mt-1 text-sm text-muted">{list.length} of {CODES.length} codes{category !== "all" && ` · ${CATEGORIES.find((c) => c.id === category)?.name}`}</p>
        </div>
        <div className="relative w-full lg:w-96">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="code-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search /orbitshot, fog, product, smile…"
            aria-label="Search codes by name or effect"
            className="h-11 w-full rounded-xl border border-line bg-bg2 pl-9 pr-9 text-sm text-fg placeholder:text-muted/70 focus:border-accent/60 focus:outline-none"
          />
          {q && <button aria-label="Clear search" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-fg"><X className="h-4 w-4" /></button>}
        </div>
      </div>

      <div className="mt-5 flex gap-1.5 overflow-x-auto pb-2" role="group" aria-label="Filter by category">
        <button className="seg shrink-0" aria-pressed={category === "all"} onClick={() => onCategory("all")}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="seg inline-flex shrink-0 items-center gap-1.5" aria-pressed={category === c.id} onClick={() => onCategory(c.id)}>
            <CategoryIcon name={c.icon} className="h-3.5 w-3.5" />{c.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by use case">
        <span className="mr-1 text-xs text-muted">Suitable for:</span>
        {(Object.keys(USE_CASE_LABEL) as UseCase[]).map((u) => (
          <button key={u} className="seg" aria-pressed={use === u} onClick={() => setUse(use === u ? null : u)}>{USE_CASE_LABEL[u]}</button>
        ))}
        <button className="seg ml-auto inline-flex items-center gap-1.5" aria-pressed={favOnly} onClick={() => setFavOnly(!favOnly)}>
          <Heart className={`h-3.5 w-3.5 ${favOnly ? "fill-accent" : ""}`} /> Favorites only
        </button>
      </div>

      {list.length ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((c) => <MotionCard key={c.slug} code={c} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center text-sm text-muted">No codes match. Try another search or clear the filters.</div>
      )}
    </section>
  );
}
