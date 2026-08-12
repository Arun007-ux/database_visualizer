"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Activity, Database, Sparkles, MessageSquareCode, SearchCheck, Dna, Clock, Plug, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Observatory", href: "/observatory", icon: Activity },
  { name: "Explorer", href: "/explore", icon: Database },
  { name: "AI Discovery", href: "/discover", icon: Sparkles },
  { name: "Ask Database", href: "/ask", icon: MessageSquareCode },
  { name: "Investigate", href: "/investigations", icon: SearchCheck },
  { name: "Data DNA", href: "/dna", icon: Dna },
  { name: "Time Machine", href: "/time-machine", icon: Clock },
  { name: "Connect DB", href: "/connect", icon: Plug },
  { name: "Settings", href: "/settings", icon: Settings }
];

export const MobileNav: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed top-3 left-3 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-white shadow-xl"
      >
        {isOpen ? <X className="w-5 h-5 text-purple-400" /> : <Menu className="w-5 h-5 text-purple-400" />}
      </button>

      {isOpen && (
        <div className="fixed inset-0 top-14 bg-[#080914] border-t border-slate-800 p-6 flex flex-col gap-2 z-50 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-purple-600/20 text-purple-300 border border-purple-500/30" : "text-slate-300 hover:bg-slate-800/60"
                )}
              >
                <Icon className="w-5 h-5 text-purple-400" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
