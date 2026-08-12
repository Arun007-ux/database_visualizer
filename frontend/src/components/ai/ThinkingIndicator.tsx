"use client";

import React from "react";
import { Sparkles, Database, ShieldCheck, Cpu } from "lucide-react";
import { motion } from "framer-motion";

export const ThinkingIndicator: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 max-w-md space-y-2.5 my-3 shadow-lg shadow-purple-500/5"
    >
      <div className="flex items-center gap-2.5 text-xs font-mono text-purple-300 font-semibold">
        <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
        <span>DataNova AI Agent is thinking...</span>
      </div>

      <div className="space-y-1.5 text-[11px] font-mono text-slate-400 pl-6">
        <div className="flex items-center gap-2">
          <Database className="w-3 h-3 text-purple-400 animate-pulse" />
          <span>Inspecting active relational schema & foreign keys</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>Validating safe read-only SQL syntax</span>
        </div>
        <div className="flex items-center gap-2">
          <Cpu className="w-3 h-3 text-cyan-400 animate-pulse" />
          <span>Executing database query & compiling evidence</span>
        </div>
      </div>
    </motion.div>
  );
};
