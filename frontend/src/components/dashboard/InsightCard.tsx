"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, AlertCircle, TrendingUp, SearchCheck, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InsightItem } from "@/types/analytics";

interface InsightCardProps {
  insight: InsightItem;
}

export const InsightCard: React.FC<InsightCardProps> = ({ insight }) => {
  const severityBadge = {
    critical: { variant: "rose" as const, label: "CRITICAL" },
    important: { variant: "amber" as const, label: "IMPORTANT" },
    notice: { variant: "cyan" as const, label: "NOTICE" },
    positive: { variant: "emerald" as const, label: "HEALTHY" }
  }[insight.severity];

  return (
    <Card glass className="p-5 border-l-4 border-l-purple-500 hover:border-slate-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={severityBadge.variant} size="sm">
                {severityBadge.label}
              </Badge>
              <span className="text-[11px] font-mono text-slate-500 uppercase">{insight.category}</span>
            </div>
            <h4 className="text-sm font-bold text-white tracking-tight">{insight.title}</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{insight.description}</p>
          </div>
        </div>

        <Link href={`/investigations?q=${encodeURIComponent(insight.title)}`}>
          <Button variant="outline" size="sm" icon={<SearchCheck className="w-3.5 h-3.5" />}>
            Investigate
          </Button>
        </Link>
      </div>

      {insight.evidence && insight.evidence.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-slate-500">Evidence:</span>
          {insight.evidence.map((ev, i) => (
            <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
              {ev}
            </span>
          ))}
        </div>
      )}
    </Card>
  );
};
