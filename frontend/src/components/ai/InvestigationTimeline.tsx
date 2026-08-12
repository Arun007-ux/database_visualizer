"use client";

import React from "react";
import { CheckCircle2, Search, AlertCircle, FileText, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { InvestigationResponse } from "@/types/ai";

interface InvestigationTimelineProps {
  investigation: InvestigationResponse;
}

export const InvestigationTimeline: React.FC<InvestigationTimelineProps> = ({ investigation }) => {
  return (
    <div className="space-y-6">
      {/* Executive Finding Summary */}
      <Card glass className="p-6 border-l-4 border-l-purple-500">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800/80 mb-4">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white tracking-tight">Root Cause Investigation Finding</h3>
          </div>
          <Badge variant="emerald" size="md">
            Confidence: {investigation.confidence}
          </Badge>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed font-sans font-medium">{investigation.finding}</p>

        <div className="mt-4 p-4 rounded-xl bg-purple-950/20 border border-purple-800/40 space-y-1">
          <span className="text-xs font-mono font-semibold text-purple-400 uppercase tracking-wider block">Primary Cause</span>
          <p className="text-xs font-mono text-purple-200">{investigation.primary_cause}</p>
        </div>
      </Card>

      {/* Animated Reasoning Steps Timeline */}
      <Card glass className="p-6">
        <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-4">Investigation Timeline</h4>
        <div className="space-y-4">
          {investigation.steps.map((step) => (
            <div key={step.step_number} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h5 className="text-xs font-bold text-white font-mono">{step.title}</h5>
                <p className="text-xs text-slate-400 mt-0.5 font-sans">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Contributing Factors & Evidence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card glass className="p-5">
          <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3">Contributing Factors</h4>
          <ul className="space-y-2">
            {investigation.contributing_factors.map((factor, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-300 font-sans">
                <span className="text-purple-400 font-bold">•</span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card glass className="p-5">
          <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3">Supporting Evidence</h4>
          <ul className="space-y-2">
            {investigation.evidence.map((ev, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-300 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{ev}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};
