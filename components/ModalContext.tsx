"use client";
import { createContext, useContext, useState } from "react";
import { PreviewModal } from "./PreviewModal";

const Ctx = createContext<(slug: string) => void>(() => {});
export const useOpenPreview = () => useContext(Ctx);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  return (
    <Ctx.Provider value={setSlug}>
      {children}
      {slug && <PreviewModal slug={slug} onClose={() => setSlug(null)} onNavigate={setSlug} />}
    </Ctx.Provider>
  );
}
