"use client";

import React, { useEffect, useState } from "react";
import { Clock, LineChart as ChartIcon, Calendar, Filter } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { TimeMachineTrends } from "@/types/analytics";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

export default function TimeMachinePage() {
  const [trends, setTrends] = useState<TimeMachineTrends | null>(null);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);

  const fetchTrends = async (r: string) => {
    try {
      setLoading(true);
      const res = await api.getTemporalTrends(r);
      setTrends(res);
    } catch (err) {
      console.error("Time Machine error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends(range);
  }, [range]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Clock className="w-6 h-6 text-purple-400" />
            Time Machine Temporal Analytics
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Track database insertion velocities, record accumulation trends, and metric behavior over time.
          </p>
        </div>

        {/* Range Buttons */}
        <div className="flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800 text-xs font-mono">
          {["7d", "30d", "90d", "1y"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-xl uppercase transition-all ${
                range === r ? "bg-purple-600 text-white font-bold" : "text-slate-400 hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart */}
      {loading ? (
        <Skeleton className="h-[400px] w-full" />
      ) : trends && trends.has_temporal_data ? (
        <Card glass className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                Temporal Trend Analysis ({trends.target_table})
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Grouped by column '{trends.target_column}'
              </p>
            </div>
            <Badge variant="purple">Active Time Series</Badge>
          </div>

          <div className="w-full h-80 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends.trends}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2038" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090a16",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "12px"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="records"
                  stroke="#a855f7"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      ) : (
        <Card glass className="p-12 text-center text-slate-400 font-mono text-xs">
          No date/time timestamp columns detected for temporal trend charting.
        </Card>
      )}
    </div>
  );
}
