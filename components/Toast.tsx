"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { Check } from "lucide-react";

const Ctx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [key, setKey] = useState(0);
  const show = useCallback((m: string) => {
    setMsg(m);
    setKey((k) => k + 1);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 1800);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center">
        {msg && (
          <div key={key} className="toast-in flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm text-fg shadow-xl">
            <Check className="h-4 w-4 text-accent" aria-hidden /> {msg}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
