"use client";
import Link from "next/link";
import { CODES } from "@/lib/codes";
import { setBuilderSelection, useFavorites } from "@/lib/storage";
import { MotionCard } from "@/components/MotionCard";
import { useRouter } from "next/navigation";

export default function FavoritesPage() {
  const favs = useFavorites();
  const router = useRouter();
  const list = CODES.filter((c) => favs.includes(c.slug));
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Favorites</h1>
          <p className="mt-2 text-sm text-muted">{list.length ? `${list.length} saved code${list.length > 1 ? "s" : ""}, stored in this browser.` : "Codes you save appear here."}</p>
        </div>
        {list.length > 0 && (
          <button className="btn-ghost" onClick={() => { setBuilderSelection(list.slice(0, 3).map((c) => c.slug)); router.push("/prompt-builder"); }}>
            Send first 3 to Prompt Builder
          </button>
        )}
      </div>
      {list.length ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((c) => <MotionCard key={c.slug} code={c} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-12 text-center text-sm text-muted">
          Tap the heart on any preview to save it. <Link href="/#library" className="text-accent hover:underline">Browse the library →</Link>
        </div>
      )}
    </div>
  );
}
