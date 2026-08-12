"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, Download, Database } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

interface TableViewerProps {
  tableName: string;
}

export const TableViewer: React.FC<TableViewerProps> = ({ tableName }) => {
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchRows = async () => {
    try {
      setLoading(true);
      const res = await api.getTableRows(tableName, page, pageSize, search);
      setData(res.rows);
      setTotalPages(res.total_pages);
      setTotalRows(res.total_rows);
    } catch (err) {
      console.error("Failed to load table data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchRows();
  }, [tableName]);

  useEffect(() => {
    fetchRows();
  }, [page]);

  const headers = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="space-y-4">
      {/* Search & Export Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={`Filter ${tableName}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchRows()}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
          <span>Showing {data.length} of {(totalRows ?? 0).toLocaleString()} rows</span>
          <Button variant="outline" size="sm" onClick={fetchRows}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Table Content */}
      <div className="rounded-2xl border border-slate-800 bg-[#080914] overflow-x-auto">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : data.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-mono text-xs">
            No records found in table '{tableName}'.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                {headers.map((h) => (
                  <th key={h} className="p-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  {headers.map((h) => {
                    const val = row[h];
                    const isNull = val === null || val === undefined;
                    return (
                      <td key={h} className="p-3 max-w-xs truncate text-slate-200">
                        {isNull ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[10px] border border-rose-500/20 font-bold">
                            NULL
                          </span>
                        ) : typeof val === "object" ? (
                          <pre className="text-[10px] text-purple-300 truncate">{JSON.stringify(val)}</pre>
                        ) : (
                          String(val)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-2xl border border-slate-800 text-xs font-mono">
        <span className="text-slate-400">
          Page {page} of {totalPages || 1}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            icon={<ChevronLeft className="w-4 h-4" />}
          >
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            icon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};
