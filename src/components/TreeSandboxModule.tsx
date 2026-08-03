import React, { useState, useRef } from "react";
import { GameDefinition, GameNode } from "../types/game";
import { layoutTree, PositionedNode } from "../utils/treeLayout";
import { NodeEditorModal } from "./NodeEditorModal";
import { NormalFormMatrixPanel } from "./NormalFormMatrixPanel";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Edit3,
  Plus,
  GitBranch,
  Sparkles,
  Info,
  Layers,
} from "lucide-react";

interface TreeSandboxModuleProps {
  game: GameDefinition;
  onUpdateGameTree: (updatedRoot: GameNode) => void;
  speBranchIds?: Set<string>;
  prunedBranchIds?: Set<string>;
  propagatedPayoffsMap?: Map<string, number[]>;
}

export const TreeSandboxModule: React.FC<TreeSandboxModuleProps> = ({
  game,
  onUpdateGameTree,
  speBranchIds = new Set(),
  prunedBranchIds = new Set(),
  propagatedPayoffsMap = new Map(),
}) => {
  const [zoom, setZoom] = useState(1);
  const [selectedNode, setSelectedNode] = useState<GameNode | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Compute Layout
  const { root: positionedRoot, width, height } = layoutTree(game.rootNode, {
    levelHeight: 130,
    minSiblingDistance: 160,
    startX: 120,
    startY: 90,
  });

  const handleFitToView = () => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth - 64;
      const containerHeight = containerRef.current.clientHeight - 80;
      const scaleX = containerWidth / (width || 800);
      const scaleY = containerHeight / (height || 600);
      const computedScale = Math.min(scaleX, scaleY);
      const clampedScale = Math.min(Math.max(computedScale, 0.35), 1.25);
      setZoom(Number(clampedScale.toFixed(2)));
    } else {
      setZoom(0.75);
    }
  };

  const handleNodeClick = (node: GameNode) => {
    setSelectedNode(node);
    setIsModalOpen(true);
  };

  const handleSaveNode = (updatedNode: GameNode) => {
    // Recursive update of target node in tree
    function updateRecursive(current: GameNode): GameNode {
      if (current.id === updatedNode.id) {
        return updatedNode;
      }
      if (current.children) {
        return {
          ...current,
          children: current.children.map((b) => ({
            ...b,
            targetNode: updateRecursive(b.targetNode),
          })),
        };
      }
      return current;
    }

    const newRoot = updateRecursive(game.rootNode);
    onUpdateGameTree(newRoot);
  };

  const handleDeleteNode = (nodeId: string) => {
    function deleteRecursive(current: GameNode): GameNode {
      if (!current.children) return current;

      const filteredChildren = current.children
        .filter((b) => b.targetNode.id !== nodeId)
        .map((b) => ({
          ...b,
          targetNode: deleteRecursive(b.targetNode),
        }));

      return {
        ...current,
        children: filteredChildren,
      };
    }

    const newRoot = deleteRecursive(game.rootNode);
    onUpdateGameTree(newRoot);
  };

  // Render SVG recursive tree elements
  const renderTreeElements = (node: PositionedNode) => {
    const isTerminal = node.type === "terminal";
    const propagated = propagatedPayoffsMap.get(node.id);

    return (
      <g key={node.id} className="transition-all duration-300">
        {/* Draw Branches to Children */}
        {node.childrenPositioned?.map((branch) => {
          const target = branch.targetNode;
          const isSPE = speBranchIds.has(branch.branchId);
          const isPruned = prunedBranchIds.has(branch.branchId);

          // Curve path from parent to child
          const startX = node.x;
          const startY = node.y + 24;
          const endX = target.x;
          const endY = target.y - 24;
          const midY = (startY + endY) / 2;

          const pathD = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;

          // Midpoint for action label
          const labelX = (startX + endX) / 2;
          const labelY = (startY + endY) / 2;

          return (
            <g key={branch.branchId}>
              {/* Branch Curve */}
              <path
                d={pathD}
                fill="none"
                stroke={
                  isSPE
                    ? "#0D9488" // Teal-600
                    : isPruned
                    ? "#E11D48" // Rose-600 (Non-credible threat)
                    : "#64748B" // Slate-500
                }
                strokeWidth={isSPE ? "4" : isPruned ? "1.5" : "2"}
                strokeDasharray={isPruned ? "4,4" : "none"}
                strokeOpacity={isPruned ? "0.4" : "1"}
                className="transition-all duration-300"
              />

              {/* Action Label Badge */}
              <g
                transform={`translate(${labelX}, ${labelY})`}
                className="cursor-pointer"
              >
                <rect
                  x="-42"
                  y="-12"
                  width="84"
                  height="22"
                  rx="4"
                  fill={isSPE ? "#F0FDFA" : isPruned ? "#FFF1F2" : "#ffffff"}
                  stroke={isSPE ? "#0D9488" : isPruned ? "#FDA4AF" : "#CBD5E1"}
                  strokeWidth="1.2"
                />
                <text
                  textAnchor="middle"
                  dy="3"
                  className={`text-[10px] font-bold ${
                    isSPE ? "fill-teal-800" : isPruned ? "fill-rose-500 line-through" : "fill-slate-700"
                  }`}
                >
                  {branch.action}
                </text>
              </g>

              {/* Recursive Child Node */}
              {renderTreeElements(target)}
            </g>
          );
        })}

        {/* Decision / Terminal Node Shape */}
        <g
          transform={`translate(${node.x}, ${node.y})`}
          onClick={() => handleNodeClick(node)}
          className="cursor-pointer group"
        >
          {isTerminal ? (
            /* Terminal Leaf Box */
            <g>
              <rect
                x="-50"
                y="-18"
                width="100"
                height="36"
                rx="4"
                fill="#f8fafc"
                stroke="#1e293b"
                strokeWidth="1.5"
                className="group-hover:stroke-teal-600 transition-colors shadow-2xs"
              />
              <text textAnchor="middle" y="-2" className="text-[10px] font-bold fill-slate-800">
                {node.name || "终局"}
              </text>
              <text textAnchor="middle" y="11" className="text-[10px] font-mono font-bold fill-teal-700">
                [{node.payoffs?.join(", ") || "0, 0"}]
              </text>
            </g>
          ) : (
            /* Decision Node Circle/Capsule */
            <g>
              <rect
                x="-55"
                y="-22"
                width="110"
                height="44"
                rx="6"
                fill="#ffffff"
                stroke={propagated ? "#0D9488" : "#334155"}
                strokeWidth={propagated ? "2.5" : "1.5"}
                className="group-hover:stroke-teal-600 transition-colors shadow-2xs"
              />
              <text textAnchor="middle" y="-6" className="text-[10px] font-bold fill-slate-800">
                {node.name}
              </text>
              <text textAnchor="middle" y="10" className="text-[10px] font-semibold fill-teal-800">
                👤 {node.player}
              </text>
              {/* Edit Icon Overlay on Hover */}
              <circle
                cx="42"
                cy="-16"
                r="9"
                fill="#1e293b"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              />
              <text
                cx="42"
                cy="-16"
                textAnchor="middle"
                dy="-13"
                dx="42"
                className="text-[9px] fill-white opacity-0 group-hover:opacity-100 font-bold"
              >
                ✎
              </text>
            </g>
          )}
        </g>
      </g>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Sandbox Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">树状可视化沙盒 (Game Tree Sandbox)</h2>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold border border-slate-200">
              Interactive Topology
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            点击任意节点以修改决策者、选项或终局收益向量。系统将实时重新算拓扑并渲染。
          </p>
        </div>

        {/* Canvas Controls */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.15, 2))}
              className="p-1.5 hover:bg-white text-slate-700 rounded transition-colors text-xs flex items-center space-x-1"
              title="放大"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-2 font-bold text-slate-600">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.15, 0.35))}
              className="p-1.5 hover:bg-white text-slate-700 rounded transition-colors text-xs flex items-center space-x-1"
              title="缩小"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1.5 hover:bg-white text-slate-700 rounded transition-colors text-xs"
              title="100% 原始比例"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-slate-300 mx-0.5" />
            <button
              onClick={handleFitToView}
              className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded transition-colors text-xs font-bold flex items-center space-x-1 shadow-2xs"
              title="整体缩放适应画布，一键完整查看全博弈树"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>整体自适应</span>
            </button>
          </div>
        </div>
      </div>

      {/* Canvas & Normal Form Matrix Container */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* SVG Canvas Area Wrapper */}
        <div className="flex-1 min-w-0 w-full flex flex-col bg-slate-50 rounded-xl border border-slate-200 shadow-2xs overflow-hidden relative">
          {/* Scrollable Canvas Area */}
          <div
            ref={containerRef}
            className="w-full h-full min-h-[520px] p-8 pb-12 overflow-auto flex items-start justify-start relative bg-slate-50"
            style={{
              backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0",
              backgroundAttachment: "local",
            }}
          >
            <div
              className="transition-transform duration-200 origin-center min-w-max min-h-max"
              style={{ transform: `scale(${zoom})` }}
            >
              <svg width={width} height={height} className="overflow-visible">
                {renderTreeElements(positionedRoot)}
              </svg>
            </div>
          </div>

          {/* Bottom Fixed Legend & Status Bar */}
          <div className="border-t border-slate-200/80 bg-white/95 backdrop-blur-md px-4 py-2.5 flex flex-col md:flex-row items-center justify-between text-xs gap-3 z-10">
            <div className="flex items-center space-x-5 text-slate-700">
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-full border-2 border-slate-800 bg-white" />
                <span className="font-semibold text-[11px]">决策节点</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3.5 h-2 rounded-xs border border-slate-800 bg-slate-50" />
                <span className="font-semibold text-[11px]">收益向量 [u1, u2]</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-4 h-1 bg-teal-600 rounded-full" />
                <span className="text-teal-800 font-bold text-[11px]">SPE 均衡路径</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-4 h-0.5 bg-rose-500 border-b border-dashed border-rose-500" />
                <span className="text-rose-600 font-medium text-[11px]">剔除的不可信威胁</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-[11px] font-mono">
              <span className="text-slate-400 uppercase tracking-tighter">逻辑状态:</span>
              <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                SPE 推导求解完成
              </span>
            </div>
          </div>
        </div>

        {/* Normal Form Matrix Panel (Far Right) */}
        <NormalFormMatrixPanel game={game} speBranchIds={speBranchIds} />
      </div>

      {/* Node Editor Modal */}
      <NodeEditorModal
        node={selectedNode}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaveNode={handleSaveNode}
        onDeleteNode={handleDeleteNode}
        playersList={game.players}
      />
    </div>
  );
};
