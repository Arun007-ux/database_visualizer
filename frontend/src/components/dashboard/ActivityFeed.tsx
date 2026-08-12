"use client";

import React from "react";
import { Clock, ShieldCheck, Database, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const ActivityFeed: React.FC = () => {
  const activities = [
    { title: "Schema Inspection Complete", time: "Just now", icon: Database, color: "text-purple-400" },
    { title: "SQL Safety Guard Active (Read-Only)", time: "2m ago", icon: ShieldCheck, color: "text-emerald-400" },
    { title: "Autonomous Discovery Scan Finished", time: "5m ago", icon: Search, color: "text-cyan-400" }
  ];

  return (
    <Card glass className="p-5">
      <h4 className="text-sm font-semibold text-white tracking-tight mb-4 flex items-center gap-2">
        <Clock className="w-4 h-4 text-purple-400" />
        Live Database Activity Feed
      </h4>
      <div className="space-y-3">
        {activities.map((act, i) => {
          const Icon = act.icon;
          return (
            <div key={i} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${act.color}`} />
                <span className="text-slate-300 font-medium">{act.title}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">{act.time}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
