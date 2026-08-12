"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Database, 
  Activity, 
  Table, 
  Hash, 
  GitFork, 
  ShieldCheck, 
  Sparkles, 
  SearchCheck,
  Plus
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { HealthCard } from "@/components/dashboard/HealthCard";
import { InsightCard } from "@/components/dashboard/InsightCard";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { DatabaseGraph } from "@/components/database/DatabaseGraph";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { AnalyticsOverview, InsightItem } from "@/types/analytics";
import { DatabaseGraphResponse } from "@/types/database";

export default function ObservatoryPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [graphData, setGraphData] = useState<DatabaseGraphResponse | null>(null);
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ov, graph, ins] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getDatabaseGraph(),
        api.getInsights()
      ]);
      setOverview(ov);
      setGraphData(graph);
      setInsights(Array.isArray(ins?.insights) ? ins.insights : []);
    } catch (err) {
      console.error("Observatory page error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Activity className="w-7 h-7 text-purple-400" />
            Database Observatory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
            DataNova continuously maps, analyzes, profiles, and investigates your active relational database.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/ask">
            <Button variant="glow" size="sm" icon={<Sparkles className="w-3.5 h-3.5" />}>
              Ask AI Agent
            </Button>
          </Link>
          <Link href="/connect">
            <Button variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
              Connect DB
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            title="Database Tables"
            value={overview.table_count}
            subtitle="Discovered schema entities"
            icon={<Table className="w-5 h-5" />}
            variant="purple"
          />
          <StatCard
            title="Total Records"
            value={overview.total_rows}
            subtitle="Active database rows"
            icon={<Hash className="w-5 h-5" />}
            variant="cyan"
          />
          <StatCard
            title="Relationships"
            value={overview.relationships_count}
            subtitle="Foreign key constraints"
            icon={<GitFork className="w-5 h-5" />}
            variant="emerald"
          />
          <StatCard
            title="Health Score"
            value={`${overview.health_score}/100`}
            subtitle="Automated quality rating"
            icon={<ShieldCheck className="w-5 h-5" />}
            variant="amber"
          />
        </div>
      ) : null}

      {/* Health Score Breakdown Card */}
      {overview?.health_breakdown && (
        <HealthCard health={overview.health_breakdown} />
      )}

      {/* Real Interactive Database Graph */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <GitFork className="w-4 h-4 text-purple-400" />
            Interactive Schema Graph
          </h3>
          <span className="text-xs font-mono text-slate-500">Pan & Zoom Table Nodes</span>
        </div>
        {graphData ? (
          <DatabaseGraph graphData={graphData} />
        ) : (
          <Skeleton className="h-[500px] w-full" />
        )}
      </div>

      {/* Proactive AI Insights Feed & Activity Feed */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Autonomous Discovery Insights
            </h3>
            <Link href="/discover" className="text-xs font-mono text-purple-400 hover:underline">
              View All ➔
            </Link>
          </div>

          <div className="space-y-3">
            {(insights || []).slice(0, 3).map((ins) => (
              <InsightCard key={ins.id} insight={ins} />
            ))}
          </div>
        </div>

        <div>
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
