"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Filter, SearchCheck, RefreshCw } from "lucide-react";
import { InsightCard } from "@/components/dashboard/InsightCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { InsightItem } from "@/types/analytics";

export default function DiscoverPage() {
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await api.getInsights();
      setInsights(Array.isArray(res?.insights) ? res.insights : []);
    } catch (err) {
      console.error("Discover page error:", err);
      setInsights([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const safeInsights = Array.isArray(insights) ? insights : [];
  const filteredInsights = safeInsights.filter((ins) => {
    if (!ins) return false;
    if (filterSeverity === "all") return true;
    return ins.severity === filterSeverity;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-purple-400" />
            Autonomous AI Discovery Engine
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            DataNova continuously scans data distributions, null spikes, and concentration risks.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchInsights} loading={loading} icon={<RefreshCw className="w-3.5 h-3.5" />}>
          Re-scan Database
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800 w-fit text-xs font-mono">
        <span className="text-slate-500 px-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Severity:
        </span>
        {["all", "critical", "important", "notice", "positive"].map((sev) => (
          <button
            key={sev}
            onClick={() => setFilterSeverity(sev)}
            className={`px-3 py-1.5 rounded-xl capitalize transition-all ${
              filterSeverity === sev ? "bg-purple-600 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      {/* Insight Cards Grid */}
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : filteredInsights.length === 0 ? (
        <div className="p-12 text-center text-slate-400 font-mono">No discoveries match specified severity filter.</div>
      ) : (
        <div className="space-y-4">
          {filteredInsights.map((ins) => (
            <InsightCard key={ins.id} insight={ins} />
          ))}
        </div>
      )}
    </div>
  );
}
