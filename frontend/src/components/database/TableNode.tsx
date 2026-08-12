"use client";

import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Key, Table, Hash } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface TableNodeProps {
  data: {
    label: string;
    rowCount: number;
    columns: { name: string; type: string; isPk: boolean; semanticType: string }[];
    primaryKeys: string[];
  };
}

export const TableNode = memo(({ data }: TableNodeProps) => {
  return (
    <div className="w-72 rounded-2xl bg-[#0c0d1b] border-2 border-purple-500/40 shadow-2xl shadow-purple-500/10 overflow-hidden font-sans select-none">
      <Handle type="target" position={Position.Top} className="!bg-purple-400 !w-3 !h-3 !border-2 !border-slate-900" />
      
      {/* Node Header */}
      <div className="bg-gradient-to-r from-purple-900/60 via-indigo-900/40 to-slate-900 px-4 py-3 border-b border-purple-500/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-purple-300" />
          <span className="font-bold text-sm text-white tracking-tight">{data.label}</span>
        </div>
        <Badge variant="purple" size="sm">
          {(data.rowCount ?? 0).toLocaleString()} rows
        </Badge>
      </div>

      {/* Node Columns */}
      <div className="p-2 space-y-1 max-h-56 overflow-y-auto">
        {data.columns.map((col, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs font-mono"
          >
            <div className="flex items-center gap-1.5 truncate">
              {col.isPk ? (
                <Key className="w-3 h-3 text-amber-400 shrink-0" />
              ) : (
                <Hash className="w-3 h-3 text-slate-500 shrink-0" />
              )}
              <span className={col.isPk ? "text-amber-300 font-semibold truncate" : "text-slate-300 truncate"}>
                {col.name}
              </span>
            </div>
            <span className="text-[10px] text-slate-500 uppercase">{col.type}</span>
          </div>
        ))}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-cyan-400 !w-3 !h-3 !border-2 !border-slate-900" />
    </div>
  );
});

TableNode.displayName = "TableNode";
