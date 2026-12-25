"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, Moon, Search, Sun, Wand2, X } from "lucide-react";
import { setTheme, useFavorites, useTheme, useBuilderSelection } from "@/lib/storage";

const NAV = [
  { href: "/#library", label: "Explore Codes" },
  { href: "/#how-to-use", label: "How to Use" },
  { href: "/prompt-builder", label: "Prompt Builder" },
  { href: "/favorites", label: "Favorites" },
  { href: "/about", label: "About" },
];

export function Header() {
  const theme = useTheme();
  const favs = useFavorites();
  const sel = useBuilderSelection();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const badge = (label: string) =>
    label === "Favorites" && favs.length ? favs.length : label === "Prompt Builder" && sel.length ? sel.length : null;

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="AI Motion Library by Shahadat GFX home">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/50 bg-accent/10">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 18 9 6l4 8 3-5 5 9" strokeLinejoin="round" strokeLinecap="round" /></svg>
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight">AI Motion Library</span>
            <span className="block text-[11px] font-medium text-accent">by Shahadat GFX</span>
          </span>
        </Link>
        <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => {
            const active = n.href === path;
            const b = badge(n.label);
            return (
              <Link key={n.href} href={n.href} className={`relative rounded-lg px-3 py-2 text-sm transition ${active ? "text-accent" : "text-muted hover:text-fg"}`}>
                {n.label}
                {b !== null && <span className="ml-1 rounded-full bg-accent/20 px-1.5 text-[10px] text-accent">{b}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button aria-label="Search codes" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:text-fg"
            onClick={() => { if (path !== "/") router.push("/#library"); setTimeout(() => document.getElementById("code-search")?.focus(), path === "/" ? 0 : 400); document.getElementById("library")?.scrollIntoView(); }}>
            <Search className="h-4 w-4" />
          </button>
          <button aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:text-fg" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button aria-label="Open menu" aria-expanded={open} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:text-fg md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line px-4 pb-3 md:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2.5 text-sm text-muted hover:text-fg">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
    <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-line bg-bg/95 backdrop-blur-md md:hidden" aria-label="Mobile bottom">
      <Link href="/#library" className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted"><Search className="h-5 w-5" />Explore</Link>
      <Link href="/prompt-builder" className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted"><Wand2 className="h-5 w-5" />Builder{sel.length ? ` (${sel.length})` : ""}</Link>
      <Link href="/favorites" className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted"><Heart className="h-5 w-5" />Saved{favs.length ? ` (${favs.length})` : ""}</Link>
    </nav>
    </>
  );
}
