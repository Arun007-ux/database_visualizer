"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Database, ShieldCheck, Activity, ArrowRight, Play, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";

export default function StartupPage() {
  const router = useRouter();
  const [connecting, setConnecting] = useState(false);
  const [stepMessage, setStepMessage] = useState("");

  const handleExploreDemo = async () => {
    setConnecting(true);
    const steps = [
      "Connecting to DataNova Engine...",
      "Discovering relational schema & tables...",
      "Mapping foreign key constraints...",
      "Profiling statistical metadata & null rates...",
      "Generating AI proactive insights..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setStepMessage(steps[i]);
      await new Promise((r) => setTimeout(r, 400));
    }

    try {
      await api.discoverDatabase();
    } catch (err) {
      console.warn("Demo DB connection check:", err);
    }

    router.push("/observatory");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[82vh] text-center max-w-4xl mx-auto py-10">
      {/* Brand Badge */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-mono mb-6 shadow-lg shadow-purple-500/10"
      >
        <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
        <span>Autonomous Database Intelligence Platform</span>
      </motion.div>

      {/* Main Title */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight"
      >
        Turn your database into <br />
        <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
          autonomous intelligence.
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-slate-400 text-base sm:text-lg max-w-2xl mt-4 mb-8 leading-relaxed font-sans"
      >
        DataNova continuously connects, inspects, profiles, visualizes, and answers natural-language SQL queries across any relational database.
      </motion.p>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center gap-4 mb-12"
      >
        <Button
          variant="glow"
          size="lg"
          loading={connecting}
          onClick={handleExploreDemo}
          icon={<Play className="w-4 h-4" />}
        >
          Explore Demo Database
        </Button>

        <Link href="/connect">
          <Button variant="secondary" size="lg" icon={<Database className="w-4 h-4" />}>
            Connect Your Database
          </Button>
        </Link>
      </motion.div>

      {/* Onboarding Animation Status */}
      {connecting && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/30 max-w-md w-full text-center my-4 font-mono text-xs text-purple-200"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
            <span className="font-bold">{stepMessage}</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3">
            <div className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full animate-pulse w-3/4" />
          </div>
        </motion.div>
      )}

      {/* Feature Highlights Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left w-full mt-6"
      >
        <Card glass className="p-5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
            <Activity className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Dynamic Graph Engine</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Auto-discovers tables, primary keys, foreign key constraints, and builds interactive React Flow graphs.
          </p>
        </Card>

        <Card glass className="p-5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white mb-1">Natural Language SQL</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Translates questions into read-only SQL queries with automatic chart generation and evidence grounding.
          </p>
        </Card>

        <Card glass className="p-5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white mb-1">SQL Safety Guard</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Strict read-only query validator blocking destructive commands (DROP, DELETE, UPDATE) with execution limits.
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
