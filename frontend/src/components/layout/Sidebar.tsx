"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Activity, 
  Database, 
  Sparkles, 
  MessageSquareCode, 
  SearchCheck, 
  Dna, 
  Clock, 
  Plug, 
  Settings,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Observatory", href: "/observatory", icon: Activity },
  { name: "Explorer", href: "/explore", icon: Database },
  { name: "AI Discovery", href: "/discover", icon: Sparkles },
  { name: "Ask Database", href: "/ask", icon: MessageSquareCode },
  { name: "Investigate", href: "/investigations", icon: SearchCheck },
  { name: "Data DNA", href: "/dna", icon: Dna },
  { name: "Time Machine", href: "/time-machine", icon: Clock }
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#080914] border-r border-slate-800/80 flex flex-col h-screen fixed left-0 top-0 z-40 select-none hidden md:flex">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-purple-500/20">
          <div className="w-full h-full bg-[#080914] rounded-[10px] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
          </div>
        </div>
        <div>
          <h1 className="text-base font-bold text-white tracking-wider flex items-center gap-1.5">
            DATANOVA
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">PRO</span>
          </h1>
          <p className="text-[11px] text-slate-400 font-mono tracking-tight">Database Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
          Intelligence Platform
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 group",
                isActive
                  ? "bg-purple-600/15 text-purple-300 border border-purple-500/30 shadow-md shadow-purple-500/5 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              )}
            >
              <Icon className={cn("w-4 h-4 transition-transform duration-200 group-hover:scale-110", isActive ? "text-purple-400" : "text-slate-400")} />
              <span>{item.name}</span>
            </Link>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
          Connections & Admin
        </div>
        <Link
          href="/connect"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 group",
            pathname === "/connect"
              ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
          )}
        >
          <Plug className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span>Connect DB</span>
        </Link>
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 group",
            pathname === "/settings"
              ? "bg-slate-800 text-slate-200 border border-slate-700 font-semibold"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
          )}
        >
          <Settings className="w-4 h-4 text-slate-400 group-hover:scale-110 transition-transform" />
          <span>Settings</span>
        </Link>
      </div>

      {/* Footer Status */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="overflow-hidden">
            <p className="text-xs font-medium text-slate-200 truncate">Read-Only Enforced</p>
            <p className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              SQL Safety Guard
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
