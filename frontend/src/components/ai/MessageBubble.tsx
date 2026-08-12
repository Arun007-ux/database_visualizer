"use client";

import React from "react";
import { User, Sparkles, LineChart as ChartIcon, Search } from "lucide-react";
import { SQLViewer } from "./SQLViewer";
import { EvidencePanel } from "./EvidencePanel";
import { ChatMessage } from "@/types/ai";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === "user";

  const isGuidance =
    !isUser &&
    message.content.toLowerCase().includes("try asking") &&
    message.content.toLowerCase().includes("database");

  const resp = message.response;
  const vis = resp?.visualization;

  // Safely extract visualization fields
  const visualizationType = vis?.type;
  const visualizationData = Array.isArray(vis?.data) ? vis.data : [];

  const xKey = vis?.x_key;
  const yKeys = Array.isArray(vis?.y_keys) ? vis.y_keys : [];

  return (
    <div
      className={`flex gap-3 my-4 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
          isUser
            ? "bg-purple-600/20 border-purple-500/30 text-purple-300"
            : "bg-gradient-to-tr from-purple-600 to-cyan-500 text-white border-transparent shadow-lg shadow-purple-500/20"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}
      </div>

      {/* Bubble Container */}
      <div
        className={`max-w-2xl w-full rounded-2xl p-5 border ${
          isUser
            ? "bg-purple-950/30 border-purple-800/40 text-purple-100"
            : isGuidance
            ? "bg-cyan-950/60 border-cyan-500/30 text-cyan-50"
            : "bg-[#0b0c1b] border-slate-800 text-slate-200"
        }`}
      >
        <p className="text-sm font-sans leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>

        {!isUser && resp && (
          <div className="mt-4 space-y-3">

            {/* =========================
                STAT VISUALIZATION
               ========================= */}
            {visualizationType === "stat" &&
              visualizationData.length > 0 && (
                <div className="p-5 rounded-xl bg-[#060712] border border-slate-800 my-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300 font-semibold mb-3">
                    <ChartIcon className="w-4 h-4 text-purple-400" />

                    <span>
                      {vis?.title || "Result"}
                    </span>
                  </div>

                  <div className="text-3xl font-extrabold text-white">
                    {visualizationData[0]?.value ?? "—"}
                  </div>

                  <div className="text-xs text-slate-500 mt-1 font-mono">
                    {visualizationData[0]?.label
                      ?.replaceAll("_", " ")
                      ?.toUpperCase()}
                  </div>
                </div>
              )}

            {/* =========================
                LINE / BAR CHART
               ========================= */}
            {(visualizationType === "line" ||
              visualizationType === "bar") &&
              visualizationData.length > 0 &&
              xKey &&
              yKeys.length > 0 && (
                <div className="p-4 rounded-xl bg-[#060712] border border-slate-800 my-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300 font-semibold mb-3">
                    <ChartIcon className="w-4 h-4 text-purple-400" />

                    <span>
                      {vis?.title || "Data Visualization"}
                    </span>
                  </div>

                  <div className="w-full h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      {visualizationType === "line" ? (
                        <LineChart data={visualizationData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#1e2038"
                          />

                          <XAxis
                            dataKey={xKey}
                            stroke="#64748b"
                            fontSize={11}
                          />

                          <YAxis
                            stroke="#64748b"
                            fontSize={11}
                          />

                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#090a16",
                              borderColor: "#334155",
                              borderRadius: "12px",
                              color: "#fff",
                              fontSize: "12px",
                            }}
                          />

                          <Line
                            type="monotone"
                            dataKey={yKeys[0]}
                            stroke="#a855f7"
                            strokeWidth={3}
                            dot={{ fill: "#a855f7" }}
                          />
                        </LineChart>
                      ) : (
                        <BarChart data={visualizationData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#1e2038"
                          />

                          <XAxis
                            dataKey={xKey}
                            stroke="#64748b"
                            fontSize={11}
                          />

                          <YAxis
                            stroke="#64748b"
                            fontSize={11}
                          />

                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#090a16",
                              borderColor: "#334155",
                              borderRadius: "12px",
                              color: "#fff",
                              fontSize: "12px",
                            }}
                          />

                          <Bar
                            dataKey={yKeys[0]}
                            fill="#a855f7"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

            {/* =========================
                TABLE VISUALIZATION
               ========================= */}
            {visualizationType === "table" &&
              visualizationData.length > 0 && (
                <div className="p-4 rounded-xl bg-[#060712] border border-slate-800 my-3 overflow-x-auto">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300 font-semibold mb-3">
                    <ChartIcon className="w-4 h-4 text-purple-400" />

                    <span>
                      {vis?.title || "Data Output"}
                    </span>
                  </div>

                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-800">
                        {Object.keys(visualizationData[0]).map(
                          (key) => (
                            <th
                              key={key}
                              className="text-left p-2 text-slate-400 font-mono"
                            >
                              {key.replaceAll("_", " ")}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>

                    <tbody>
                      {visualizationData.map(
                        (row: Record<string, unknown>, index: number) => (
                          <tr
                            key={index}
                            className="border-b border-slate-900"
                          >
                            {Object.keys(
                              visualizationData[0]
                            ).map((key) => (
                              <td
                                key={key}
                                className="p-2 text-slate-300"
                              >
                                {String(row[key] ?? "")}
                              </td>
                            ))}
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}

            {/* =========================
                INVESTIGATION SUMMARY
               ========================= */}
            {resp.investigation && (
              <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/20">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-300 font-semibold mb-2">
                  <Search className="w-4 h-4" />

                  Investigation Summary
                </div>

                <p className="text-sm text-amber-50">
                  {resp.investigation.finding}
                </p>

                <div className="mt-3 space-y-2 text-xs text-amber-100/90">
                  <div>
                    <span className="font-semibold">
                      Primary cause:
                    </span>{" "}
                    {resp.investigation.primary_cause}
                  </div>

                  <div>
                    <span className="font-semibold">
                      Contributing factors:
                    </span>{" "}
                    {Array.isArray(
                      resp.investigation.contributing_factors
                    )
                      ? resp.investigation.contributing_factors.join(
                          ", "
                        )
                      : "None"}
                  </div>
                </div>
              </div>
            )}

            {/* =========================
                SQL VIEWER
               ========================= */}
            {resp.sql && <SQLViewer sql={resp.sql} />}

            {/* =========================
                EVIDENCE & CONFIDENCE
               ========================= */}
            <EvidencePanel
              tablesUsed={resp.tables_used || []}
              evidence={resp.evidence || []}
              confidence={resp.confidence || "low"}
            />
          </div>
        )}
      </div>
    </div>
  );
};
