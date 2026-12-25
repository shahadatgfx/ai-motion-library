import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/Toast";
import { ModalProvider } from "@/components/ModalContext";
import { ThemeSync } from "@/components/ThemeSync";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Motion Library — 100 AI Video Codes",
  description: "See every camera move, effect and transformation before you generate. Interactive previews and prompt builder for Google Flow, Kling, Higgsfield and Seedance.",
};
export const viewport: Viewport = { themeColor: "#0B0D12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=JSON.parse(localStorage.getItem('aml:theme'));if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light')}}catch(e){}` }} />
      </head>
      <body className="min-h-screen font-sans">
        <ThemeSync />
        <ToastProvider>
          <ModalProvider>
            <Header />
            <main>{children}</main>
            <footer className="mt-24 border-t border-line">
              <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
                <span>AI Motion Library · 100 codes · 10 categories</span>
                <span className="flex gap-4">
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
