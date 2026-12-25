import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/Toast";
import { ModalProvider } from "@/components/ModalContext";
import { ThemeSync } from "@/components/ThemeSync";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Motion Library by Shahadat GFX — 100 AI Video Codes",
  description: "Created by Shahadat GFX. See every camera move, effect and transformation before you generate. Interactive previews and prompt builder for Google Flow, Kling, Higgsfield and Seedance.",
  authors: [{ name: "Shahadat GFX", url: "https://shahadatgfx3.github.io/" }],
  creator: "Shahadat GFX",
};
export const viewport: Viewport = { themeColor: "#0B0D12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=JSON.parse(localStorage.getItem('aml:theme'));if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light')}}catch(e){}` }} />
      </head>
      <body className="min-h-screen pb-16 font-sans md:pb-0">
        <ThemeSync />
        <ToastProvider>
          <ModalProvider>
            <Header />
            <main>{children}</main>
            <footer className="mt-24 border-t border-line">
              <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
                <span>
                  <span className="block text-sm">Created by <span className="font-medium text-accent">Shahadat GFX</span></span>
                  <span className="mt-1 block">AI Motion Library · 100 codes · 10 categories</span>
                </span>
                <span className="flex flex-wrap gap-x-4 gap-y-2">
                  <a href="https://www.behance.net/shahadatgfx" target="_blank" rel="noreferrer" className="hover:text-fg">Behance</a>
                  <a href="https://www.instagram.com/shahadatgfx1" target="_blank" rel="noreferrer" className="hover:text-fg">Instagram</a>
                  <a href="https://shahadatgfx3.github.io/" target="_blank" rel="noreferrer" className="hover:text-fg">Website</a>
                  <Link href="/previews" className="hover:text-fg">Preview Manager</Link>
                  <Link href="/about" className="hover:text-fg">Publishing previews</Link>
                </span>
              </div>
            </footer>
          </ModalProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
