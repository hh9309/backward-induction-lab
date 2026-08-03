import React, { useRef, useState } from "react";
import { GameDefinition, GameNode } from "../types/game";
import { InductionResult } from "../types/game";
import { Download, Image as ImageIcon, Sparkles, Check, Copy } from "lucide-react";

interface GameTreeSvgDiagramProps {
  game: GameDefinition;
  result: InductionResult;
}

interface LayoutNode {
  id: string;
  name: string;
  player: string;
  type: "decision" | "chance" | "terminal";
  payoffs?: number[];
  x: number;
  y: number;
  depth: number;
  isTerminal: boolean;
  isSpeNode: boolean;
  propagatedPayoff?: number[];
  children: {
    branchId: string;
    action: string;
    probability?: number;
    target: LayoutNode;
    isSpe: boolean;
    isPruned: boolean;
  }[];
}

export const GameTreeSvgDiagram: React.FC<GameTreeSvgDiagramProps> = ({ game, result }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [copied, setCopied] = useState(false);

  // 1. Build layout tree
  const colWidth = 150;
  const rowHeight = 110;
  const topMargin = 110;
  const bottomMargin = 80;
  const sideMargin = 90;

  let leafCounter = 0;
  let maxDepth = 0;

  function buildLayoutNode(
    node: GameNode,
    depth: number,
    speNodeIds: Set<string>,
    speBranchIds: Set<string>,
    prunedBranchIds: Set<string>,
    propagatedPayoffsMap: Map<string, number[]>
  ): LayoutNode {
    if (depth > maxDepth) maxDepth = depth;
    const isTerminal = node.type === "terminal" || !node.children || node.children.length === 0;
    const propagatedPayoff = propagatedPayoffsMap.get(node.id) || node.payoffs;

    if (isTerminal) {
      const x = leafCounter * colWidth + sideMargin;
      const y = depth * rowHeight + topMargin;
      leafCounter++;

      return {
        id: node.id,
        name: node.name || node.player,
        player: node.player,
        type: node.type,
        payoffs: node.payoffs,
        x,
        y,
        depth,
        isTerminal: true,
        isSpeNode: speNodeIds.has(node.id),
        propagatedPayoff,
        children: [],
      };
    }

    const childrenLayouts = node.children!.map((branch) => {
      const childLayout = buildLayoutNode(
        branch.targetNode,
        depth + 1,
        speNodeIds,
        speBranchIds,
        prunedBranchIds,
        propagatedPayoffsMap
      );

      const isSpe = speBranchIds.has(branch.id);
      const isPruned = prunedBranchIds.has(branch.id);

      return {
        branchId: branch.id,
        action: branch.action,
        probability: branch.probability,
        target: childLayout,
        isSpe,
        isPruned,
      };
    });

    const firstChild = childrenLayouts[0].target;
    const lastChild = childrenLayouts[childrenLayouts.length - 1].target;
    const x = (firstChild.x + lastChild.x) / 2;
    const y = depth * rowHeight + topMargin;

    return {
      id: node.id,
      name: node.name || node.player,
      player: node.player,
      type: node.type,
      payoffs: node.payoffs,
      x,
      y,
      depth,
      isTerminal: false,
      isSpeNode: speNodeIds.has(node.id),
      propagatedPayoff,
      children: childrenLayouts,
    };
  }

  // Derive SPE Node IDs from spePath
  const speNodeIds = new Set<string>();
  speNodeIds.add(game.rootNode.id);
  result.spePath.forEach((p) => {
    speNodeIds.add(p.nodeId);
    speNodeIds.add(p.targetNodeId);
  });

  leafCounter = 0;
  maxDepth = 0;
  const layoutRoot = buildLayoutNode(
    game.rootNode,
    0,
    speNodeIds,
    result.speBranchIds,
    result.prunedBranchIds,
    result.propagatedPayoffsMap
  );

  const totalWidth = Math.max(860, leafCounter * colWidth + sideMargin * 2);
  const totalHeight = (maxDepth + 1) * rowHeight + topMargin + bottomMargin;

  // Collect all nodes & edges for flat rendering
  const allNodes: LayoutNode[] = [];
  const allEdges: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    action: string;
    isSpe: boolean;
    isPruned: boolean;
    branchId: string;
  }[] = [];

  function collectFlat(node: LayoutNode) {
    allNodes.push(node);
    for (const child of node.children) {
      allEdges.push({
        fromX: node.x,
        fromY: node.y,
        toX: child.target.x,
        toY: child.target.y,
        action: child.action,
        isSpe: child.isSpe,
        isPruned: child.isPruned,
        branchId: child.branchId,
      });
      collectFlat(child.target);
    }
  }

  collectFlat(layoutRoot);

  // Colors mapping for players
  const playerColorMap: Record<string, { bg: string; border: string; text: string }> = {};
  const palette = [
    { bg: "#0f766e", border: "#14b8a6", text: "#ffffff" }, // Teal
    { bg: "#1e293b", border: "#475569", text: "#ffffff" }, // Slate
    { bg: "#4338ca", border: "#6366f1", text: "#ffffff" }, // Indigo
    { bg: "#b45309", border: "#f59e0b", text: "#ffffff" }, // Amber
    { bg: "#be123c", border: "#f43f5e", text: "#ffffff" }, // Rose
  ];

  game.players.forEach((p, idx) => {
    playerColorMap[p] = palette[idx % palette.length];
  });

  // Download handlers
  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const svgString = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${game.name}_SPE均衡结构图.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    if (!svgRef.current) return;
    const svgElement = svgRef.current;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const blobURL = URL.createObjectURL(blob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = 2; // High DPI
      canvas.width = totalWidth * scale;
      canvas.height = totalHeight * scale;
      const context = canvas.getContext("2d");
      if (context) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.scale(scale, scale);
        context.drawImage(image, 0, 0);
        const png = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.href = png;
        downloadLink.download = `${game.name}_SPE均衡结构图.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
      URL.revokeObjectURL(blobURL);
    };
    image.src = blobURL;
  };

  const handleCopySvgCode = () => {
    if (!svgRef.current) return;
    const svgString = new XMLSerializer().serializeToString(svgRef.current);
    navigator.clipboard.writeText(svgString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const spePathText = result.spePath.map((p) => `${p.player}: ${p.chosenAction}`).join(" ➔ ");

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">
              SPE 均衡路径矢量可视化分析图 (SVG Game Tree)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            自动标注子博弈精炼纳什均衡（SPE）粗实线路径、剔除分支（红虚线）与终局收益向量。
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleCopySvgCode}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? "已复制 SVG" : "复制 SVG"}</span>
          </button>
          <button
            onClick={handleDownloadSvg}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>导出 SVG</span>
          </button>
          <button
            onClick={handleDownloadPng}
            className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-2xs"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>导出高精 PNG</span>
          </button>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl bg-slate-50/50 p-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${totalWidth} ${totalHeight}`}
          className="w-full h-auto min-w-[750px] font-sans"
          style={{ background: "#ffffff" }}
        >
          {/* SVG Definitions */}
          <defs>
            {/* SPE Arrow Marker */}
            <marker
              id="spe-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
            </marker>

            {/* Normal Arrow Marker */}
            <marker
              id="normal-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
            </marker>

            {/* Pruned Cross Pattern */}
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
            </pattern>

            {/* Filter for Drop Shadow */}
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.08" />
            </filter>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#0d9488" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width={totalWidth} height={totalHeight} fill="url(#grid)" />

          {/* Diagram Title Banner */}
          <g transform="translate(20, 20)">
            <rect x="0" y="0" width={totalWidth - 40} height="56" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
            <text x="20" y="24" fontSize="14" fontWeight="bold" fill="#0f172a">
              {game.name} · SPE 逆向归纳结构与路径图
            </text>
            <text x="20" y="42" fontSize="11" fill="#475569">
              均衡路径: <tspan fontWeight="bold" fill="#0d9488">{spePathText || "静态无序"}</tspan> | 均衡收益向量: <tspan fontWeight="bold" fontFamily="monospace" fill="#0f172a">[{result.spePayoffs.join(", ")}]</tspan>
            </text>

            {/* Top Legend */}
            <g transform={`translate(${totalWidth - 360}, 16)`}>
              {/* SPE Line */}
              <line x1="0" y1="12" x2="25" y2="12" stroke="#0d9488" strokeWidth="4" />
              <text x="32" y="16" fontSize="10" fill="#0f172a" fontWeight="bold">
                SPE 主路径
              </text>

              {/* Pruned Line */}
              <line x1="110" y1="12" x2="135" y2="12" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4,4" />
              <text x="142" y="16" fontSize="10" fill="#94a3b8">
                不可信剪枝
              </text>

              {/* Terminal Badge */}
              <rect x="215" y="4" width="30" height="16" rx="4" fill="#0f172a" />
              <text x="230" y="16" textAnchor="middle" fontSize="9" fill="#2dd4bf" fontWeight="bold" fontFamily="monospace">
                [P]
              </text>
              <text x="250" y="16" fontSize="10" fill="#0f172a" fontWeight="bold">
                收益
              </text>
            </g>
          </g>

          {/* Render All Edges / Branches */}
          {allEdges.map((edge) => {
            const midX = (edge.fromX + edge.toX) / 2;
            const midY = (edge.fromY + edge.toY) / 2;

            return (
              <g key={edge.branchId}>
                {/* Edge Path Line */}
                <line
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke={edge.isSpe ? "#0d9488" : edge.isPruned ? "#cbd5e1" : "#64748b"}
                  strokeWidth={edge.isSpe ? 4 : 2}
                  strokeDasharray={edge.isPruned ? "5,5" : "none"}
                  strokeLinecap="round"
                  markerEnd={edge.isSpe ? "url(#spe-arrow)" : "url(#normal-arrow)"}
                  filter={edge.isSpe ? "url(#glow)" : undefined}
                />

                {/* Pruned Cross Icon Badge */}
                {edge.isPruned && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle r="7" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1" />
                    <text x="0" y="3" textAnchor="middle" fontSize="9" fill="#ef4444" fontWeight="bold">
                      ✕
                    </text>
                  </g>
                )}

                {/* Action Label Box */}
                <g transform={`translate(${midX}, ${midY - (edge.isPruned ? 14 : 4)})`}>
                  <rect
                    x="-35"
                    y="-11"
                    width="70"
                    height="18"
                    rx="4"
                    fill={edge.isSpe ? "#f0fdf4" : "#ffffff"}
                    stroke={edge.isSpe ? "#86efac" : "#e2e8f0"}
                    strokeWidth="1"
                    filter="url(#shadow)"
                  />
                  <text
                    x="0"
                    y="2"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={edge.isSpe ? "bold" : "normal"}
                    fill={edge.isSpe ? "#15803d" : edge.isPruned ? "#94a3b8" : "#334155"}
                  >
                    {edge.action}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Render All Decision and Terminal Nodes */}
          {allNodes.map((node) => {
            if (node.isTerminal) {
              const isSpeTerminal = node.isSpeNode;
              const payoffsStr = `[${(node.payoffs || [0, 0]).join(", ")}]`;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  filter={isSpeTerminal ? "url(#glow)" : "url(#shadow)"}
                >
                  {/* Terminal Node Card */}
                  <rect
                    x="-45"
                    y="-18"
                    width="90"
                    height="36"
                    rx="8"
                    fill={isSpeTerminal ? "#0f172a" : "#f8fafc"}
                    stroke={isSpeTerminal ? "#14b8a6" : "#cbd5e1"}
                    strokeWidth={isSpeTerminal ? 2 : 1}
                  />

                  {/* SPE Star Tag */}
                  {isSpeTerminal && (
                    <g transform="translate(-45, -24)">
                      <rect x="0" y="0" width="90" height="14" rx="3" fill="#0d9488" />
                      <text x="45" y="10" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#ffffff">
                        ★ SPE 均衡终局
                      </text>
                    </g>
                  )}

                  {/* Payoff Vector */}
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={isSpeTerminal ? "#2dd4bf" : "#1e293b"}
                  >
                    {payoffsStr}
                  </text>
                  <text
                    x="0"
                    y="14"
                    textAnchor="middle"
                    fontSize="8"
                    fill={isSpeTerminal ? "#94a3b8" : "#64748b"}
                  >
                    {node.name}
                  </text>
                </g>
              );
            }

            // Decision Node
            const colors = playerColorMap[node.player] || {
              bg: "#0f766e",
              border: "#14b8a6",
              text: "#ffffff",
            };

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {/* Node Outer Ring if SPE */}
                {node.isSpeNode && (
                  <circle r="22" fill="none" stroke="#0d9488" strokeWidth="2" strokeDasharray="3,3" />
                )}

                {/* Node Circle */}
                <circle
                  r="16"
                  fill={colors.bg}
                  stroke={node.isSpeNode ? "#14b8a6" : colors.border}
                  strokeWidth="2"
                  filter="url(#shadow)"
                />

                {/* Player Label inside Circle */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill={colors.text}
                >
                  {node.player.slice(0, 3)}
                </text>

                {/* Node Description/Name underneath */}
                <g transform="translate(0, 26)">
                  <rect
                    x="-50"
                    y="-10"
                    width="100"
                    height="18"
                    rx="4"
                    fill="#ffffff"
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    filter="url(#shadow)"
                  />
                  <text x="0" y="2" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">
                    {node.name.length > 12 ? node.name.slice(0, 11) + "…" : node.name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
