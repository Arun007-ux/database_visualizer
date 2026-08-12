"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SearchCheck, Play, Sparkles } from "lucide-react";
import { InvestigationTimeline } from "@/components/ai/InvestigationTimeline";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { InvestigationResponse } from "@/types/ai";

export const dynamic = "force-dynamic";

function InvestigationContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [question, setQuestion] = useState(initialQuery || "Why did electronics category sales fall last month?");
  const [investigation, setInvestigation] = useState<InvestigationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runInvestigation = async (qText?: string) => {
    const targetQ = (qText || question).trim();
    if (!targetQ || loading) return;

    try {
      setLoading(true);
      const res = await api.runInvestigation(targetQ);
      setInvestigation(res);
    } catch (err) {
      console.error("Investigation error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      runInvestigation(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <SearchCheck className="w-6 h-6 text-purple-400" />
          Autonomous Root Cause Investigation
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Formulates hypotheses, cross-references temporal trends, executes verification SQL queries, and isolates primary root cause drivers.
        </p>
      </div>

      {/* Investigation Prompt Bar */}
      <Card glass className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runInvestigation();
          }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter an investigation question... (e.g. 'Why did revenue drop?' or 'Investigate missing email addresses')"
            className="flex-1 w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-purple-500"
          />
          <Button variant="glow" type="submit" loading={loading} icon={<Play className="w-4 h-4" />}>
            Run Investigation
          </Button>
        </form>
      </Card>

      {/* Results / Loading Workspace */}
      {loading ? (
        <Card glass className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-purple-300">
            <Sparkles className="w-4 h-4 animate-spin text-purple-400" />
            <span>Multi-step Autonomous Investigation in progress...</span>
          </div>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-40 w-full" />
        </Card>
      ) : investigation ? (
        <InvestigationTimeline investigation={investigation} />
      ) : (
        <Card glass className="p-12 text-center text-slate-400 font-mono text-xs">
          Click 'Run Investigation' above to launch autonomous multi-step investigation.
        </Card>
      )}
    </div>
  );
}

export default function InvestigationsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full" />}>
      <InvestigationContent />
    </Suspense>
  );
}
