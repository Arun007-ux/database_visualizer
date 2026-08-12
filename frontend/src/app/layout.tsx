import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileNav } from "@/components/layout/MobileNav";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "DataNova | Autonomous Database Intelligence Platform",
  description: "AI-powered database exploration, dynamic schema visualization, profiling, health scoring, and natural-language SQL analytics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="bg-[#05050a] text-slate-100 font-sans min-h-screen antialiased selection:bg-purple-500/30 selection:text-purple-200">
        <MobileNav />
        <Sidebar />
        <div className="flex flex-col min-h-screen">
          <Topbar />
          <main className="flex-1 p-4 sm:p-6 md:p-8 ml-0 md:ml-64 max-w-7xl">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
