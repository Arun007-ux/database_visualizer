"use client";

import React from "react";
import { CheckCircle2, Table, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface EvidencePanelProps {
  tablesUsed: string[];
  evidence: string[];
  confidence: "high" | "medium" | "low";
}

export const EvidencePanel: React.FC<EvidencePanelProps> = ({
  tablesUsed,
  evidence,
  confidence
}) => {
  const confidenceBadge = {
    high: { variant: "emerald" as const, label: "High Confidence" },
    medium: { variant: "amber" as const, label: "Medium Confidence" },
    low: { variant: "rose" as const, label: "Low Confidence" }
  }[confidence];

  return (
    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 my-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Evidence & Grounding</span>
        </div>
        <Badge variant={confidenceBadge.variant} size="sm">
          {confidenceBadge.label}
        </Badge>
      </div>

      {/* Tables Used */}
      {tablesUsed.length > 0 && (
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-500">Tables Analyzed:</span>
          {tablesUsed.map((t) => (
            <Badge key={t} variant="purple">
              {t}
            </Badge>
          ))}
        </div>
      )}

      {/* Evidence Bullet List */}
      <div className="space-y-1.5 pt-1">
        {evidence.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
