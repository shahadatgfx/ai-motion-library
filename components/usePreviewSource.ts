"use client";
import { useEffect, useState } from "react";
import { useCustomPreviews, type CustomPreviewMeta } from "@/lib/storage";
import { useManifest } from "@/lib/manifest";
import { getVideoURL } from "@/lib/videoStore";

export type SourceKind = "upload" | "url" | "published" | "simulated";
export interface ResolvedSource {
  kind: SourceKind;
  src?: string;
  meta?: CustomPreviewMeta;
  platform?: string;
  notes?: string;
}

/** Priority: your upload → your URL → published file in /public/previews → simulated demo. */
export function usePreviewSource(slug: string): ResolvedSource {
  const custom = useCustomPreviews()[slug];
  const manifest = useManifest();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    if (custom?.source === "upload") getVideoURL(slug).then((u) => live && setBlobUrl(u));
    else setBlobUrl(null);
    return () => { live = false; };
  }, [slug, custom?.source, custom?.updatedAt]);

  if (custom?.source === "upload" && blobUrl) return { kind: "upload", src: blobUrl, meta: custom, platform: custom.platform, notes: custom.notes };
  if (custom?.source === "url" && custom.url) return { kind: "url", src: custom.url, meta: custom, platform: custom.platform, notes: custom.notes };
  const pub = manifest.videos[slug];
  if (pub) return { kind: "published", src: /^https?:\/\//.test(pub.file) ? pub.file : `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/previews/${pub.file}`, platform: pub.platform, notes: pub.notes };
  return { kind: "simulated" };
}
