import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "dairinin (代理人)",
  description: "이메일 자동화 에이전트 대시보드",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${mono.variable} h-full antialiased`}>
      <body className="font-mono bg-zinc-950 text-zinc-100 min-h-screen">
        <nav className="border-b border-zinc-800 px-6 py-3 flex items-center gap-6">
          <span className="text-sm font-semibold tracking-wide text-zinc-300">
            代理人 dairinin
          </span>
          <a href="/" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
            대시보드
          </a>
          <a href="/emails" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
            이메일 로그
          </a>
          <a href="/hitl" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
            승인 대기
          </a>
        </nav>
        <main className="px-6 py-8 max-w-5xl mx-auto">{children}</main>
      </body>
    </html>
  );
}
