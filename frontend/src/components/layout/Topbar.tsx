"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Database, ShieldCheck, RefreshCw, Zap, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { api } from "@/lib/api";
import { AnalyticsOverview } from "@/types/analytics";

export const Topbar: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const data = await api.getAnalyticsOverview();
      setOverview(data);
    } catch (err) {
      console.warn("Topbar overview fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#080914]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 ml-0 md:ml-64">
      {/* Active Database Info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <Database className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-white">
            {overview?.database_name || "Demo E-Commerce DB"}
          </span>
          <Badge variant="purple" size="sm" className="uppercase">
            {overview?.db_type || "SQLite"}
          </Badge>
        </div>

        {overview && (
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span>{overview.table_count} Tables</span>
            <span>•</span>
            <span>{(overview.total_rows ?? 0).toLocaleString()} Records</span>
          </div>
        )}
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {overview?.health_score && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <Zap className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="text-xs font-mono font-bold text-purple-300">
              Health {overview.health_score}/100
            </span>
          </div>
        )}

        <button
          onClick={fetchOverview}
          disabled={loading}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title="Refresh database metadata"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-purple-400" : ""}`} />
        </button>

        <Link href="/connect">
          <Button variant="glow" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
            Connect DB
          </Button>
        </Link>
      </div>
    </header>
  );
};
