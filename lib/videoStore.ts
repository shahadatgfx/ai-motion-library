"use client";
// IndexedDB storage for uploaded preview videos (Blob per code slug).
// Files stay in this browser only — they are NOT uploaded anywhere or visible to other visitors.

const DB = "ai-motion-library";
const STORE = "videos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const putVideo = (slug: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, slug));
export const getVideo = (slug: string) => tx<Blob | undefined>("readonly", (s) => s.get(slug));
export const deleteVideo = (slug: string) => tx("readwrite", (s) => s.delete(slug));

// object URLs are cached per slug and revoked when replaced
const urlCache = new Map<string, { blob: Blob; url: string }>();
export async function getVideoURL(slug: string): Promise<string | null> {
  const blob = await getVideo(slug).catch(() => undefined);
  if (!blob) return null;
  const cached = urlCache.get(slug);
  if (cached && cached.blob.size === blob.size && cached.blob.type === blob.type) return cached.url;
  if (cached) URL.revokeObjectURL(cached.url);
  const url = URL.createObjectURL(blob);
  urlCache.set(slug, { blob, url });
  return url;
}
export function forgetVideoURL(slug: string) {
  const c = urlCache.get(slug);
  if (c) URL.revokeObjectURL(c.url);
  urlCache.delete(slug);
}
