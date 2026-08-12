"use client";

import React, { useEffect, useState } from "react";
import { Dna, ShieldCheck, Database, GitFork, Layers, BarChart3, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { DataDNASummary } from "@/types/analytics";

export default function DataDNAPage() {
  const [dna, setDna] = useState<DataDNASummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDNA = async () => {
      try {
        setLoading(true);
        const res = await api.getDataDNA();
        setDna(res);
      } catch (err) {
        console.error("Data DNA error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDNA();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!dna) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <Dna className="w-6 h-6 text-purple-400" />
          Database Semantic DNA
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Automated classification of database purpose, business domain, core entities, metrics, and dimensions.
        </p>
      </div>

      {/* Domain & Purpose Card */}
      <Card glass className="p-6 border-l-4 border-l-purple-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-slate-800/80 mb-3">
          <div>
            <span className="text-xs font-mono text-purple-400 uppercase tracking-wider block">Detected Domain</span>
            <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">{dna.detected_domain}</h2>
          </div>
          <Badge variant="emerald" size="md">
            Quality Score: {dna.quality_score}/100
          </Badge>
        </div>
        <p className="text-xs text-slate-300 font-mono leading-relaxed">{dna.purpose}</p>
      </Card>

      {/* Grid Classification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Entities */}
        <Card glass className="p-5">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" /> Core Entities
          </h3>
          <div className="flex flex-wrap gap-2">
            {dna.core_entities.map((e) => (
              <Badge key={e} variant="purple" size="md">
                {e}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Key Metrics */}
        <Card glass className="p-5">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" /> Important Metrics
          </h3>
          <div className="flex flex-wrap gap-2">
            {dna.important_metrics.map((m) => (
              <Badge key={m} variant="cyan" size="md">
                {m}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Key Dimensions */}
        <Card glass className="p-5">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" /> Important Dimensions
          </h3>
          <div className="flex flex-wrap gap-2">
            {dna.important_dimensions.map((d) => (
              <Badge key={d} variant="amber" size="md">
                {d}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Temporal Dimensions */}
        <Card glass className="p-5">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" /> Temporal Attributes
          </h3>
          <div className="flex flex-wrap gap-2">
            {dna.temporal_columns.map((t) => (
              <Badge key={t} variant="emerald" size="md">
                {t}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Key Relational Mapping */}
      {dna.key_relationships.length > 0 && (
        <Card glass className="p-5">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <GitFork className="w-4 h-4 text-purple-400" /> Relational Architecture Mapping
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dna.key_relationships.map((rel, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-mono text-slate-300">
                {rel}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
