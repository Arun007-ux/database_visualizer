"use client";

import React, { useMemo, useState } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TableNode } from "./TableNode";
import { Search, Maximize2 } from "lucide-react";
import { DatabaseGraphResponse } from "@/types/database";

interface DatabaseGraphProps {
  graphData: DatabaseGraphResponse;
}

export const DatabaseGraph: React.FC<DatabaseGraphProps> = ({ graphData }) => {
  const nodeTypes = useMemo(() => ({ tableNode: TableNode }), []);
  const [searchTerm, setSearchTerm] = useState("");

  const initialNodes = useMemo(() => {
    return graphData.nodes.map((node) => ({
      ...node,
      type: "tableNode"
    }));
  }, [graphData.nodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphData.edges);

  const filteredNodes = useMemo(() => {
    if (!searchTerm) return nodes;
    return nodes.map((node) => {
      const label = String((node.data as any)?.label || "");
      const isMatch = label.toLowerCase().includes(searchTerm.toLowerCase());
      return {
        ...node,
        hidden: !isMatch
      };
    });
  }, [nodes, searchTerm]);

  return (
    <div className="relative w-full h-[600px] rounded-2xl border border-slate-800 bg-[#060712] overflow-hidden">
      {/* Search Header */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3 bg-[#0d0e1d]/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-800 shadow-xl">
        <Search className="w-4 h-4 text-slate-400 ml-1" />
        <input
          type="text"
          placeholder="Search tables..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-44 font-mono"
        />
      </div>

      <ReactFlow
        nodes={filteredNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        className="bg-[#060712]"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="#1e2038" />
        <Controls className="!bg-[#0d0e1d] !border-slate-800 !text-slate-300 !rounded-xl overflow-hidden shadow-2xl" />
        <MiniMap
          nodeColor="#8b5cf6"
          maskColor="rgba(6, 7, 18, 0.85)"
          className="!bg-[#0d0e1d] !border-slate-800 !rounded-xl overflow-hidden"
        />
      </ReactFlow>
    </div>
  );
};
