"use client";

import React, { useEffect, useState } from "react";
import { Database, Search, Table, FileText, BarChart3, Link2, Hash, Sparkles } from "lucide-react";
import { TableViewer } from "@/components/database/TableViewer";
import { SchemaPanel } from "@/components/database/SchemaPanel";
import { ColumnProfile } from "@/components/database/ColumnProfile";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { DatabaseDiscoverResponse, DatabaseSummaryResponse, TableSummary } from "@/types/database";

export default function ExplorePage() {
  const [schema, setSchema] = useState<DatabaseDiscoverResponse | null>(null);
  const [selectedTable, setSelectedTable] = useState<TableSummary | null>(null);
  const [tableSearch, setTableSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"data" | "schema" | "profile" | "relationships">("data");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<DatabaseSummaryResponse | null>(null);

  useEffect(() => {
    const fetchSchema = async () => {
      try {
        setLoading(true);
        const [schemaRes, summaryRes] = await Promise.all([api.discoverDatabase(), api.getDatabaseSummary()]);
        setSchema(schemaRes);
        setSummary(summaryRes);
        if (schemaRes.tables.length > 0) {
          setSelectedTable(schemaRes.tables[0]);
        }
      } catch (err) {
        console.error("Explore page error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchema();
  }, []);

  const filteredTables = schema
    ? schema.tables.filter((t) => t.name.toLowerCase().includes(tableSearch.toLowerCase()))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <Database className="w-6 h-6 text-purple-400" />
          Database Explorer
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Inspect records, schema definitions, foreign key constraints, and column statistics.
        </p>
      </div>

      {summary && (
        <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-950/70 via-slate-900 to-slate-950 p-4 shadow-lg shadow-purple-500/10">
          <div className="flex items-center gap-2 text-purple-300 text-sm font-mono font-semibold uppercase tracking-[0.2em]">
            <Sparkles className="w-4 h-4" />
            Intelligence Summary
          </div>
          <p className="mt-2 text-sm text-slate-200">{summary.summary}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {summary.highlights.map((item) => (
              <span key={item} className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Sidebar: Tables List */}
        <div className="md:col-span-1 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search tables..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="bg-[#080914] border border-slate-800 rounded-2xl p-2 max-h-[600px] overflow-y-auto space-y-1">
            {loading ? (
              <div className="p-3 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              filteredTables.map((t) => {
                const isSelected = selectedTable?.name === t.name;
                return (
                  <button
                    key={t.name}
                    onClick={() => setSelectedTable(t)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-mono transition-all text-left ${
                      isSelected
                        ? "bg-purple-600/20 text-purple-300 border border-purple-500/30 font-bold shadow-lg shadow-purple-500/10"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Table className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span className="truncate">{t.name}</span>
                    </div>
                    <Badge variant={isSelected ? "purple" : "slate"} size="sm">
                      {(t.row_count ?? 0).toLocaleString()}
                    </Badge>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Workspace: Selected Table Content */}
        <div className="md:col-span-3 space-y-4">
          {selectedTable ? (
            <>
              {/* Table Title Bar & Tabs */}
              <div className="bg-[#080914] p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                    {selectedTable.name}
                    <Badge variant="purple">{(selectedTable.row_count ?? 0).toLocaleString()} rows</Badge>
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {selectedTable.column_count ?? 0} columns • {selectedTable.relationships?.length ?? 0} relationships
                  </p>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                  <button
                    onClick={() => setActiveTab("data")}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      activeTab === "data" ? "bg-purple-600 text-white font-bold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Data Viewer
                  </button>
                  <button
                    onClick={() => setActiveTab("schema")}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      activeTab === "schema" ? "bg-purple-600 text-white font-bold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Schema
                  </button>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      activeTab === "profile" ? "bg-purple-600 text-white font-bold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Column Profile
                  </button>
                </div>
              </div>

              {/* Tab Workspace */}
              {activeTab === "data" && <TableViewer tableName={selectedTable.name} />}
              {activeTab === "schema" && <SchemaPanel table={selectedTable} />}
              {activeTab === "profile" && <ColumnProfile tableName={selectedTable.name} />}
            </>
          ) : (
            <div className="p-12 text-center text-slate-400 font-mono">Select a table from the sidebar to inspect.</div>
          )}
        </div>
      </div>
    </div>
  );
}