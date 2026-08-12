"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  variant?: "purple" | "cyan" | "emerald" | "amber";
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = "purple"
}) => {
  const accentColors = {
    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-purple-500/10",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20 shadow-cyan-500/10",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/10",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20 shadow-amber-500/10"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card glass className="p-5 relative overflow-hidden group hover:border-slate-700 transition-all">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">{title}</p>
            <h3 className="text-2xl font-bold text-white mt-1.5 font-mono tracking-tight group-hover:text-purple-300 transition-colors">
              {typeof value === "number" ? (value ?? 0).toLocaleString() : (value ?? "")}
            </h3>
            {subtitle && <p className="text-xs text-slate-400 mt-1 font-sans">{subtitle}</p>}
          </div>

          <div className={cn("w-11 h-11 rounded-xl border flex items-center justify-center shadow-lg transition-transform group-hover:scale-110", accentColors[variant])}>
            {icon}
          </div>
        </div>

        {trend && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
            <span>↑ {trend}</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
};
