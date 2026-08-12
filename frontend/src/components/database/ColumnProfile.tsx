"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { TableProfileResponse } from "@/types/database";

interface ColumnProfileProps {
  tableName: string;
}

export const ColumnProfile: React.FC<ColumnProfileProps> = ({ tableName }) => {
  const [profile, setProfile] = useState<TableProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await api.getTableProfile(tableName);
        setProfile(data);
      } catch (err) {
        console.error("Failed to load table profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [tableName]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-4">
      {profile.columns.map((col) => (
        <div key={col.column_name} className="p-4 rounded-2xl bg-[#080914] border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-2 font-mono">
              <span className="font-bold text-sm text-white">{col.column_name}</span>
              <span className="text-xs text-purple-400">({col.data_type})</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="cyan">{col.semantic_type}</Badge>
              <Badge variant={col.quality_status.includes("High") ? "rose" : "emerald"}>
                {col.quality_status}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Null Rate</span>
              <span className={`font-bold ${col.null_percentage > 20 ? "text-rose-400" : "text-slate-200"}`}>
                {col.null_percentage}% ({col.null_count})
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Unique Rate</span>
              <span className="font-bold text-slate-200">
                {col.unique_percentage}% ({col.unique_count})
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Min Value</span>
              <span className="font-bold text-slate-200 truncate block">
                {col.min_val !== null && col.min_val !== undefined ? String(col.min_val) : "N/A"}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500 block">Max Value / Avg</span>
              <span className="font-bold text-slate-200 truncate block">
                {col.avg_val !== null ? `Avg: ${col.avg_val}` : col.max_val !== null ? String(col.max_val) : "N/A"}
              </span>
            </div>
          </div>

          {col.top_values && col.top_values.length > 0 && (
            <div className="pt-2">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">Top Frequent Values</span>
              <div className="flex flex-wrap gap-2">
                {col.top_values.map((v, idx) => (
                  <span key={idx} className="text-xs font-mono px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                    <strong className="text-purple-300">{v.value}</strong> ({v.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
