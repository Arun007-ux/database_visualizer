"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Database, CheckCircle2, ShieldCheck, ArrowRight, Server, FileCode, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { api } from "@/lib/api";

export default function ConnectPage() {
  const router = useRouter();
  const [dbType, setDbType] = useState<"sqlite" | "postgresql" | "mysql">("sqlite");
  const [formData, setFormData] = useState({
    path: "datanova_demo.db",
    host: "localhost",
    port: 5432,
    database: "analytics",
    username: "postgres",
    password: "",
    database_url: ""
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      await api.connectDatabase({
        db_type: dbType,
        ...formData
      });
      setStep(4);
      setTimeout(() => {
        router.push("/observatory");
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to connect to specified database.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Database className="w-6 h-6 text-purple-400" />
          Connect Database to DataNova
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          DataNova uses session-level read-only connections. Credentials are never sent to LLMs.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <span className={step >= 1 ? "text-purple-300 font-bold" : ""}>1. Database Engine</span>
        <span>➔</span>
        <span className={step >= 2 ? "text-purple-300 font-bold" : ""}>2. Connection Parameters</span>
        <span>➔</span>
        <span className={step >= 3 ? "text-purple-300 font-bold" : ""}>3. Validate & Launch</span>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      {/* Step 1: Choose DB Engine */}
      {step === 1 && (
        <Card glass className="p-6 space-y-5">
          <h3 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">Step 1: Select Database Engine</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => setDbType("sqlite")}
              className={`p-5 rounded-2xl border text-left transition-all ${
                dbType === "sqlite"
                  ? "bg-purple-600/15 border-purple-500 text-white shadow-lg shadow-purple-500/10"
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <FileCode className="w-6 h-6 text-purple-400 mb-2" />
              <div className="font-bold text-sm text-white">SQLite File</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">Embedded DB file</div>
            </button>

            <button
              onClick={() => setDbType("postgresql")}
              className={`p-5 rounded-2xl border text-left transition-all ${
                dbType === "postgresql"
                  ? "bg-purple-600/15 border-purple-500 text-white shadow-lg shadow-purple-500/10"
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <Server className="w-6 h-6 text-cyan-400 mb-2" />
              <div className="font-bold text-sm text-white">PostgreSQL</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">Postgres Relational</div>
            </button>

            <button
              onClick={() => setDbType("mysql")}
              className={`p-5 rounded-2xl border text-left transition-all ${
                dbType === "mysql"
                  ? "bg-purple-600/15 border-purple-500 text-white shadow-lg shadow-purple-500/10"
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <Server className="w-6 h-6 text-emerald-400 mb-2" />
              <div className="font-bold text-sm text-white">MySQL / MariaDB</div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">MySQL Engine</div>
            </button>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <Button variant="glow" onClick={() => setStep(2)} icon={<ArrowRight className="w-4 h-4" />}>
              Continue
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2 & 3: Connection Form */}
      {(step === 2 || step === 3) && (
        <form onSubmit={handleConnect}>
          <Card glass className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">Step 2: Connection Parameters ({dbType.toUpperCase()})</h3>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1.5">Database URL (optional)</label>
                <input
                  type="text"
                  value={formData.database_url}
                  onChange={(e) => setFormData({ ...formData, database_url: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  placeholder="postgresql://user:pass@host:5432/dbname"
                />
                <p className="text-[11px] text-slate-500 font-mono mt-1">You can paste a full connection URL here instead of filling each field manually.</p>
              </div>

              {dbType === "sqlite" ? (
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1.5">Database File Path</label>
                  <input
                    type="text"
                    value={formData.path}
                    onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                    placeholder="e.g. datanova_demo.db or C:/data/my_database.db"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-slate-300 block mb-1.5">Host</label>
                    <input
                      type="text"
                      value={formData.host}
                      onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono text-slate-300 block mb-1.5">Port</label>
                    <input
                      type="number"
                      value={formData.port}
                      onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) || 5432 })}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono text-slate-300 block mb-1.5">Database Name</label>
                    <input
                      type="text"
                      value={formData.database}
                      onChange={(e) => setFormData({ ...formData, database: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono text-slate-300 block mb-1.5">Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-mono text-slate-300 block mb-1.5">Password</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                      placeholder="Enter password..."
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <Button variant="outline" type="button" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button variant="glow" type="submit" loading={loading}>
                Test & Connect Database
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* Step 4: Success */}
      {step === 4 && (
        <Card glass className="p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">Database Connected Successfully</h3>
          <p className="text-xs text-slate-400 font-mono">Transitioning to Observatory dashboard...</p>
        </Card>
      )}
    </div>
  );
}
