import React, { useState, useEffect, useRef } from "react";
import { GameDefinition, InductionResult } from "../types/game";
import { solveBackwardInduction } from "../utils/backwardInduction";
import { layoutTree } from "../utils/treeLayout";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  CheckCircle,
  XCircle,
  ArrowRight,
  Sparkles,
  Award,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";

interface StepPruningModuleProps {
  game: GameDefinition;
}

export const StepPruningModule: React.FC<StepPruningModuleProps> = ({ game }) => {
  const result: InductionResult = solveBackwardInduction(game.rootNode, game.players);
  const steps = result.steps;

  const [currentStepIndex, setCurrentStepIndex] = useState(0); // 0 = initial, 1..N = steps
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1500); // ms per step

  const totalSteps = steps.length;

  // Auto-play timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, totalSteps, speed]);

  const activeStep = currentStepIndex > 0 ? steps[currentStepIndex - 1] : null;

  // Calculate cumulative pruned and active branches up to currentStepIndex
  const currentPrunedBranches = new Set<string>();
  const currentSPEBranches = new Set<string>();
  const currentPropagatedPayoffs = new Map<string, number[]>();

  for (let i = 0; i < currentStepIndex && i < steps.length; i++) {
    const s = steps[i];
    s.prunedBranchIds.forEach((bId) => currentPrunedBranches.add(bId));
    currentSPEBranches.add(s.chosenBranchId);
    currentPropagatedPayoffs.set(s.subgameNodeId, s.propagatedPayoffs);
  }

  // Render tree layout for preview
  const { root: positionedRoot, width, height } = layoutTree(game.rootNode, {
    levelHeight: 120,
    minSiblingDistance: 160,
    startX: 120, // Shifted rightwards so nodes have ample left margin
    startY: 90,  // Shifted downwards so top root node and labels have generous clearance
  });

  const [zoom, setZoom] = useState(0.85);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleFitToView = () => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth - 48;
      const containerHeight = containerRef.current.clientHeight - 60;
      const scaleX = containerWidth / (width || 800);
      const scaleY = containerHeight / (height || 600);
      const computedScale = Math.min(scaleX, scaleY);
      const clampedScale = Math.min(Math.max(computedScale, 0.35), 1.25);
      setZoom(Number(clampedScale.toFixed(2)));
    } else {
      setZoom(0.75);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-teal-500/20 text-teal-300 border border-teal-400/30 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-sm">
              核心推导动画
            </span>
            <h2 className="text-xl font-bold tracking-tight">逆向归纳与步进剪枝全拆解</h2>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            动态演示自底向上（从叶子节点至根节点）剔除不可信威胁与子博弈精炼纳什均衡（SPE）推导过程。
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center space-x-3 bg-slate-800/90 border border-slate-700/80 p-2 rounded-lg shrink-0">
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIndex(0);
            }}
            className="p-1.5 hover:bg-slate-700 rounded text-slate-300 transition-colors"
            title="回到起点"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIndex((prev) => Math.max(0, prev - 1));
            }}
            className="px-2.5 py-1 hover:bg-slate-700 text-xs text-slate-200 font-bold rounded"
          >
            上一步
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs rounded transition-colors flex items-center space-x-1 shadow-2xs"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "暂停" : "自动演示"}</span>
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIndex((prev) => Math.min(totalSteps, prev + 1));
            }}
            className="px-2.5 py-1 hover:bg-slate-700 text-xs text-slate-200 font-bold rounded"
          >
            下一步
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentStepIndex(totalSteps);
            }}
            className="p-1.5 hover:bg-slate-700 rounded text-slate-300 transition-colors"
            title="跳至终点"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Slider */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>
            步进进度: <strong className="text-teal-700 font-mono">{currentStepIndex}</strong> / {totalSteps} 步
          </span>
          <span className="text-slate-500 text-[11px] font-mono">
            {currentStepIndex === 0
              ? "初始动态博弈树 (未剪枝)"
              : currentStepIndex === totalSteps
              ? "逆向推导完毕 · 得出 SPE 均衡"
              : activeStep?.title}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max={totalSteps}
          value={currentStepIndex}
          onChange={(e) => {
            setIsPlaying(false);
            setCurrentStepIndex(parseInt(e.target.value, 10));
          }}
          className="w-full accent-teal-600 cursor-pointer"
        />
      </div>

      {/* Step Detail Card & Tree Render Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step Explanation Panel (Left Col) */}
        <div className="lg:col-span-5 space-y-4">
          {currentStepIndex === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="w-8 h-8 rounded bg-slate-100 text-slate-800 font-bold flex items-center justify-center text-xs">
                准备
              </div>
              <h3 className="font-bold text-slate-900 text-base">未剪枝初始博弈树</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                这是原博弈的完全信息博弈树。请点击“下一步”或“自动演示”，观察如何自底向上剔除不具备后向可信度的非最优分支。
              </p>
            </div>
          ) : activeStep ? (
            <div className="bg-white border border-teal-200 rounded-xl p-6 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase font-mono text-teal-800 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                  第 {activeStep.stepIndex} 步 / 共 {totalSteps} 步
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  决策者: <strong className="text-slate-800">{activeStep.subgamePlayer}</strong>
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-base">{activeStep.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                {activeStep.description}
              </p>

              {/* Branch Comparison Table */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  该子博弈分支理性比较:
                </div>
                <div className="space-y-1.5">
                  {activeStep.evaluations.map((ev) => (
                    <div
                      key={ev.branchId}
                      className={`p-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                        ev.isChosen
                          ? "bg-teal-50/80 border-teal-300 text-teal-950 font-medium"
                          : "bg-rose-50/50 border-rose-200 text-rose-500 line-through opacity-80"
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        {ev.isChosen ? (
                          <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                        <span>选项 '{ev.actionLabel}'</span>
                      </div>
                      <div className="font-mono font-bold">
                        收益向量: [{ev.payoffVector.join(", ")}]
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Propagated Payoff */}
              <div className="bg-slate-900 text-white p-3 rounded-lg text-xs space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                  逆向传播传递收益 (Propagated Payoff):
                </span>
                <div className="text-sm font-mono font-bold text-teal-400">
                  [{activeStep.propagatedPayoffs.join(", ")}]
                </div>
              </div>
            </div>
          ) : null}

          {/* Final SPE Summary Card (when step === totalSteps) */}
          {currentStepIndex === totalSteps && (
            <div className="bg-slate-900 text-white rounded-xl p-6 space-y-3 shadow-md border border-teal-800">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-teal-400" />
                <h3 className="font-bold text-base">子博弈精炼纳什均衡 (SPE) 总结</h3>
              </div>
              <div className="text-xs text-slate-300 space-y-2">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">SPE 路径决策链:</span>
                  <div className="font-semibold text-teal-300 mt-0.5">
                    {result.spePath.map((p) => `${p.player}: ${p.chosenAction}`).join(" → ")}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">SPE 均衡最终收益向量:</span>
                  <div className="font-mono text-base font-bold text-teal-400 mt-0.5">
                    [{result.spePayoffs.join(", ")}]
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tree Interactive Step Renderer (Right Col) */}
        <div
          ref={containerRef}
          className="lg:col-span-7 bg-[#F9FAFB] border border-slate-200 rounded-xl p-6 overflow-auto min-h-[500px] flex items-start justify-start relative shadow-2xs"
        >
          {/* Floating Zoom Controls */}
          <div className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-xs border border-slate-200/90 rounded-lg p-1 shadow-xs flex items-center space-x-1 text-slate-700">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.15, 2.0))}
              className="p-1.5 hover:bg-slate-100 rounded transition-colors text-xs"
              title="放大"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-semibold px-1 text-slate-600 min-w-[36px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.15, 0.35))}
              className="p-1.5 hover:bg-slate-100 rounded transition-colors text-xs"
              title="缩小"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1.5 hover:bg-slate-100 rounded transition-colors text-xs"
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

          <div
            className="transition-transform duration-200 origin-top-left"
            style={{ transform: `scale(${zoom})` }}
          >
            <svg width={width} height={height} className="overflow-visible">
            {/* Custom renderer reflecting currentStepIndex pruning state */}
            {function renderStepTree(node) {
              const isTerminal = node.type === "terminal";
              const currentProp = currentPropagatedPayoffs.get(node.id);

              return (
                <g key={node.id}>
                  {node.childrenPositioned?.map((branch) => {
                    const target = branch.targetNode;
                    const isPruned = currentPrunedBranches.has(branch.branchId);
                    const isSPE = currentSPEBranches.has(branch.branchId);

                    const startX = node.x;
                    const startY = node.y + 20;
                    const endX = target.x;
                    const endY = target.y - 20;
                    const midY = (startY + endY) / 2;
                    const pathD = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;

                    return (
                      <g key={branch.branchId}>
                        <path
                          d={pathD}
                          fill="none"
                          stroke={isSPE ? "#0D9488" : isPruned ? "#E11D48" : "#64748b"}
                          strokeWidth={isSPE ? "4" : isPruned ? "1.5" : "2"}
                          strokeDasharray={isPruned ? "4,4" : "none"}
                          strokeOpacity={isPruned ? "0.4" : "1"}
                        />
                        <g transform={`translate(${(startX + endX) / 2}, ${midY})`}>
                          <rect
                            x="-38"
                            y="-11"
                            width="76"
                            height="20"
                            rx="4"
                            fill={isSPE ? "#F0FDFA" : isPruned ? "#FFF1F2" : "#ffffff"}
                            stroke={isSPE ? "#0D9488" : isPruned ? "#FDA4AF" : "#cbd5e1"}
                          />
                          <text
                            textAnchor="middle"
                            dy="3"
                            className={`text-[9px] font-bold ${
                              isSPE ? "fill-teal-800" : isPruned ? "fill-rose-500 line-through" : "fill-slate-700"
                            }`}
                          >
                            {branch.action}
                          </text>
                        </g>
                        {renderStepTree(target)}
                      </g>
                    );
                  })}

                  <g transform={`translate(${node.x}, ${node.y})`}>
                    {/* Root Node Label Badge */}
                    {node.depth === 0 && (
                      <g transform="translate(0, -32)">
                        <rect x="-36" y="-10" width="72" height="18" rx="3" fill="#0F172A" />
                        <text textAnchor="middle" dy="2" className="text-[8px] font-bold fill-teal-300 uppercase tracking-wider">
                          博弈起点
                        </text>
                      </g>
                    )}

                    {isTerminal ? (
                      <g>
                        <rect x="-42" y="-16" width="84" height="32" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
                        <text textAnchor="middle" y="4" className="text-[9px] font-mono font-bold fill-teal-800">
                          [{node.payoffs?.join(", ")}]
                        </text>
                      </g>
                    ) : (
                      <g>
                        <rect
                          x="-50"
                          y="-20"
                          width="100"
                          height="40"
                          rx="6"
                          fill={activeStep?.subgameNodeId === node.id ? "#F0FDFA" : "#ffffff"}
                          stroke={activeStep?.subgameNodeId === node.id ? "#0D9488" : "#334155"}
                          strokeWidth={activeStep?.subgameNodeId === node.id ? "3" : "1.5"}
                        />
                        <text textAnchor="middle" y="-5" className="text-[9px] font-bold fill-slate-800">
                          {node.name}
                        </text>
                        <text textAnchor="middle" y="8" className="text-[9px] font-semibold fill-teal-800">
                          {node.player}
                        </text>
                        {currentProp && (
                          <text textAnchor="middle" y="24" className="text-[8px] font-mono fill-teal-700 font-bold">
                            传递: [{currentProp.join(", ")}]
                          </text>
                        )}
                      </g>
                    )}
                  </g>
                </g>
              );
            }(positionedRoot)}
          </svg>
          </div>
        </div>
      </div>

      {/* Full Step-by-step Solution Table Exhibition (完整求解步骤展现) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-teal-600" />
              <h3 className="text-lg font-bold text-slate-900">完整求解步骤展现 (Full Step-by-Step Backward Induction)</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              逐层列出逆向归纳算法执行的全部求解步骤与数学比较逻辑。点击任意步骤行可直接联动博弈树动画。
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            共 {totalSteps} 个逆向步骤
          </span>
        </div>

        <div className="space-y-3">
          {steps.map((s, idx) => {
            const isCurrent = currentStepIndex === s.stepIndex;
            return (
              <div
                key={s.stepIndex}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStepIndex(s.stepIndex);
                }}
                className={`p-4 rounded-xl border text-xs transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-teal-50/90 border-teal-400 shadow-xs ring-2 ring-teal-500/20"
                    : "bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/60">
                  <div className="flex items-center space-x-2.5">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[11px] shrink-0 ${
                        isCurrent ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-200"
                      }`}
                    >
                      {s.stepIndex}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{s.subgameNodeName || s.title}</span>
                    <span className="bg-slate-200/80 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                      决策者: {s.subgamePlayer}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 font-mono text-xs shrink-0">
                    <span className="text-slate-500 font-semibold">逆向传递收益:</span>
                    <span className="font-bold text-teal-700 bg-teal-100/80 px-2 py-0.5 rounded">
                      [{s.propagatedPayoffs.join(", ")}]
                    </span>
                  </div>
                </div>

                <p className="text-slate-700 mt-2.5 leading-relaxed font-sans">{s.description}</p>

                {/* Branch Evaluations Detail */}
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {s.evaluations.map((ev) => (
                    <div
                      key={ev.branchId}
                      className={`p-2 rounded-lg border text-[11px] flex flex-col justify-between space-y-1 ${
                        ev.isChosen
                          ? "bg-emerald-50/90 border-emerald-300 text-emerald-950 font-medium"
                          : "bg-rose-50/80 border-rose-200 text-rose-800 line-through opacity-75"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center space-x-1">
                          {ev.isChosen ? (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          <span>动作: {ev.actionLabel}</span>
                        </span>
                        <span className="font-mono font-bold">[{ev.payoffVector.join(", ")}]</span>
                      </div>
                      <span className="text-[10px] text-slate-600 not-line-through">{ev.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

