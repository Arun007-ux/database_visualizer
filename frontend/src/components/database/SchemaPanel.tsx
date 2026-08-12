"use client";

import React from "react";
import { Key, Hash, Link2, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TableSummary } from "@/types/database";

interface SchemaPanelProps {
  table: TableSummary;
}

export const SchemaPanel: React.FC<SchemaPanelProps> = ({ table }) => {
  return (
    <div className="space-y-6">
      {/* Table Metadata Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400 font-mono">Row Count</p>
          <p className="text-xl font-bold font-mono text-white mt-1">{(table.row_count ?? 0).toLocaleString()}</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400 font-mono">Total Columns</p>
          <p className="text-xl font-bold font-mono text-white mt-1">{table.column_count ?? table.columns?.length ?? 0}</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-xs text-slate-400 font-mono">Foreign Keys</p>
          <p className="text-xl font-bold font-mono text-purple-300 mt-1">{table.relationships?.length ?? 0}</p>
        </div>
      </div>

      {/* Columns Table */}
      <div>
        <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3">Column Definitions</h4>
        <div className="rounded-xl border border-slate-800 bg-[#080914] overflow-hidden">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                <th className="p-3">Column Name</th>
                <th className="p-3">Data Type</th>
                <th className="p-3">Constraints</th>
                <th className="p-3">Nullable</th>
                <th className="p-3">Semantic Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {table.columns.map((col) => (
                <tr key={col.name} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-white flex items-center gap-2">
                    {col.primary_key ? <Key className="w-3.5 h-3.5 text-amber-400" /> : <Hash className="w-3.5 h-3.5 text-slate-500" />}
                    <span>{col.name}</span>
                  </td>
                  <td className="p-3 text-purple-300">{col.type}</td>
                  <td className="p-3">
                    {col.primary_key && <Badge variant="amber">PRIMARY KEY</Badge>}
                  </td>
                  <td className="p-3 text-slate-400">{col.nullable ? "YES" : "NO"}</td>
                  <td className="p-3">
                    <Badge variant="cyan">{col.semantic_type}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Foreign Key Relationships */}
      {table.relationships.length > 0 && (
        <div>
          <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider mb-3">Foreign Key References</h4>
          <div className="space-y-2">
            {table.relationships.map((rel, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs font-mono text-slate-300">
                <Link2 className="w-4 h-4 text-cyan-400" />
                <span>Column <strong className="text-purple-300">{rel.from_columns.join(", ")}</strong> references parent table <strong className="text-cyan-300">{rel.to_table}({rel.to_columns.join(", ")})</strong></span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
