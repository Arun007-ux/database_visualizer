"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { HealthScoreBreakdown } from "@/types/analytics";

interface HealthCardProps {
  health: HealthScoreBreakdown;
}

export const HealthCard: React.FC<HealthCardProps> = ({ health }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    if (score >= 70) return "text-amber-400 border-amber-500/30 bg-amber-500/10";
    return "text-rose-400 border-rose-500/30 bg-rose-500/10";
  };

  const metrics = [
    { name: "Schema Quality", score: health.schema_quality },
    { name: "Completeness", score: health.data_completeness },
    { name: "Duplicate Risk", score: health.duplicate_risk },
    { name: "FK Integrity", score: health.relationship_integrity },
    { name: "Consistency", score: health.data_consistency }
  ];

  return (
    <Card glass className="p-6 relative overflow-hidden">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Database Health Score</h3>
            <p className="text-xs text-slate-400 font-mono">Calculated dynamically from schema & constraints</p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-2xl border font-mono text-xl font-extrabold flex items-center gap-2 ${getScoreColor(health.overall_score)}`}>
          <span>{health.overall_score}</span>
          <span className="text-xs font-normal opacity-80">/ 100</span>
        </div>
      </div>

      {/* Metric Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-5">
        {metrics.map((m) => (
          <div key={m.name} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono mb-1.5">
              <span>{m.name}</span>
              <span className="font-semibold text-slate-200">{m.score}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${m.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Issues Detected List */}
      <div className="space-y-2">
        <p className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">Automated Diagnostic Check</p>
        {health.issues_detected.map((issue, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/60">
            {issue.includes("healthy") ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <span className="font-mono text-slate-300 leading-relaxed">{issue}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};
