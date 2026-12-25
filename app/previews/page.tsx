"use client";
import { useState } from "react";
import { FolderUp, Trash2 } from "lucide-react";
import { CODES, CODE_BY_SLUG } from "@/lib/codes";
import { setCustomPreview, useCustomPreviews } from "@/lib/storage";
import { deleteVideo, forgetVideoURL, putVideo } from "@/lib/videoStore";
import { useManifest } from "@/lib/manifest";
import { useOpenPreview } from "@/components/ModalContext";
import { useToast } from "@/components/Toast";

/** Bulk import: drop many files named after their code (orbitshot.mp4, dollyzoom.webm…). */
export default function PreviewManager() {
  const custom = useCustomPreviews();
  const manifest = useManifest();
  const open = useOpenPreview();
  const toast = useToast();
  const [report, setReport] = useState<{ ok: string[]; skipped: string[] } | null>(null);
  const [drag, setDrag] = useState(false);

  const importFiles = async (files: FileList | File[]) => {
    const ok: string[] = [], skipped: string[] = [];
    for (const f of Array.from(files)) {
      const m = f.name.toLowerCase().match(/^\/?([a-z0-9]+)\.(mp4|webm)$/);
      const slug = m?.[1];
      if (!slug || !CODE_BY_SLUG[slug]) { skipped.push(f.name); continue; }
      try {
        await putVideo(slug, f);
        forgetVideoURL(slug);
        setCustomPreview(slug, { source: "upload", fileName: f.name, mimeType: f.type, updatedAt: Date.now() });
        ok.push(slug);
      } catch {
        skipped.push(f.name);
      }
    }
    setReport({ ok, skipped });
    toast(`Imported ${ok.length} video${ok.length === 1 ? "" : "s"}`);
  };

  const rows = CODES.map((c) => ({ c, local: custom[c.slug], pub: manifest.videos[c.slug] }));
  const withVideo = rows.filter((r) => r.local || r.pub).length;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Preview Manager</h1>
      <p className="mt-2 text-sm text-muted">{withVideo} of 100 codes have a real video preview. Local uploads stay in this browser only; see About → Publishing to make them public.</p>

      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); importFiles(e.dataTransfer.files); }}
        className={`mt-6 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-10 text-center transition ${drag ? "border-accent bg-accent/5" : "border-line"}`}
      >
        <FolderUp className="h-7 w-7 text-accent" aria-hidden />
        <span className="text-sm font-medium">Drop videos here, or click to choose</span>
        <span className="text-xs text-muted">Name each file after its code: <span className="font-mono">orbitshot.mp4</span>, <span className="font-mono">dollyzoom.webm</span>, <span className="font-mono">daytonight.mp4</span>…</span>
        <input type="file" multiple accept="video/mp4,video/webm,.mp4,.webm" className="sr-only" onChange={(e) => { if (e.target.files) importFiles(e.target.files); e.target.value = ""; }} />
      </label>
      {report && (
        <p className="mt-3 text-sm text-muted">
          Imported: <span className="text-fg">{report.ok.map((s) => `/${s}`).join(", ") || "none"}</span>
          {report.skipped.length > 0 && <> · Skipped (name didn’t match a code): <span className="text-fg">{report.skipped.join(", ")}</span></>}
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-bg2 text-left text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-4 py-2.5">Code</th><th className="px-4 py-2.5">Preview in use</th><th className="hidden px-4 py-2.5 sm:table-cell">Platform</th><th className="px-4 py-2.5" /></tr>
          </thead>
          <tbody>
            {rows.map(({ c, local, pub }) => (
              <tr key={c.slug} className="border-t border-line">
                <td className="px-4 py-2"><button onClick={() => open(c.slug)} className="font-mono text-accent hover:underline">{c.code}</button></td>
                <td className="px-4 py-2 text-muted">{local ? (local.source === "upload" ? `Your upload (${local.fileName ?? "file"})` : "Your URL") : pub ? `Published · ${pub.file}` : c.engine === "canvas2d" ? "2D Demonstration" : "3D Simulation"}</td>
                <td className="hidden px-4 py-2 text-muted sm:table-cell">{local?.platform ?? pub?.platform ?? "—"}</td>
                <td className="px-4 py-2 text-right">
                  {local && (
                    <button aria-label={`Remove custom preview for ${c.code}`} className="text-muted hover:text-red-300" onClick={async () => { await deleteVideo(c.slug).catch(() => {}); forgetVideoURL(c.slug); setCustomPreview(c.slug, null); }}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
