"use client";

import React, { useEffect, useState } from "react";
import { Settings, ShieldCheck, Database, Cpu, CheckCircle2, Server } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const [dbInfo, setDbInfo] = useState<any>(null);

  useEffect(() => {
    const getInfo = async () => {
      try {
        const overview = await api.getAnalyticsOverview();
        setDbInfo(overview);
      } catch (err) {
        console.error("Settings load error:", err);
      }
    };
    getInfo();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-purple-400" />
          DataNova Platform Settings
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          System configuration, safety guard status, and active engine environment.
        </p>
      </div>

      {/* Connection & Safety Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active Database Status */}
        <Card glass className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Connected Engine</h3>
              <p className="text-xs text-slate-400 font-mono">Session Target Database</p>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono pt-2 border-t border-slate-800">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Database Name:</span>
              <span className="text-white font-bold">{dbInfo?.database_name || "datanova_demo.db"}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Engine Type:</span>
              <Badge variant="purple">{dbInfo?.db_type || "SQLite"}</Badge>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Table Count:</span>
              <span className="text-white">{dbInfo?.table_count || 5}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Total Rows:</span>
              <span className="text-white">{(dbInfo?.total_rows || 0).toLocaleString()}</span>
            </div>
          </div>
        </Card>

        {/* Security & Safety Guard */}
        <Card glass className="p-6 space-y-4 border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">SQL Security Guard</h3>
              <p className="text-xs text-slate-400 font-mono">Read-Only Safety Policy</p>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Destructive Queries Blocked (DROP, DELETE, UPDATE, INSERT)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Automatic Query Result Limit (500 rows max)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Zero Credentials Sent to External LLM Providers</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Backend API Endpoints Status */}
      <Card glass className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
          <Server className="w-4 h-4 text-purple-400" /> API Gateway Endpoints
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center">
            <span className="text-slate-400">GET /database/discover</span>
            <Badge variant="emerald">ACTIVE</Badge>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center">
            <span className="text-slate-400">POST /ai/ask</span>
            <Badge variant="emerald">ACTIVE</Badge>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center">
            <span className="text-slate-400">GET /analytics/overview</span>
            <Badge variant="emerald">ACTIVE</Badge>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center">
            <span className="text-slate-400">POST /investigate</span>
            <Badge variant="emerald">ACTIVE</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
