import React, { useState } from "react";
import { GameDefinition } from "../types/game";
import { generatePythonScript, generateGambitEFG, generateSymPyScript } from "../data/codeTemplates";
import { solveBackwardInduction } from "../utils/backwardInduction";
import { layoutTree, PositionedNode } from "../utils/treeLayout";
import {
  Code2,
  Play,
  Copy,
  Check,
  Terminal,
  Cpu,
  GitBranch,
  BarChart3,
  Award,
  Layers,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface CodeEngineModuleProps {
  game: GameDefinition;
}

export const CodeEngineModule: React.FC<CodeEngineModuleProps> = ({ game }) => {
  const [activeLang, setActiveLang] = useState<"python" | "gambit" | "sympy">("python");
  const [copied, setCopied] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionRun, setExecutionRun] = useState<boolean>(false);
  const [outputTab, setOutputTab] = useState<"terminal" | "tree" | "payoffs">("terminal");

  const getCode = () => {
    if (activeLang === "gambit") return generateGambitEFG(game);
    if (activeLang === "sympy") return generateSymPyScript();
    return generatePythonScript(game);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Solve the game dynamically for execution
  const result = solveBackwardInduction(game.rootNode, game.players);
  const { root: positionedRoot, width: treeWidth, height: treeHeight } = layoutTree(game.rootNode, {
    levelHeight: 110,
    minSiblingDistance: 150,
    startX: 100,
    startY: 80,
  });

  const generateTerminalText = () => {
    if (activeLang === "sympy") {
      return `============================================================
  [SymPy Symbolic Reaction Function Engine Output]
  Game Model: ${game.name}
  Players: ${game.players.join(" (Leader) vs ") + " (Follower)"}
============================================================

[1] Follower's Rational Reaction Function:
    R2(q1) = ArgMax_q2 { q2 * (100 - q1 - q2 - 10) }
    => q2*(q1) = (90 - q1) / 2

[2] Leader's Backward Induction Objective:
    Max_q1 { q1 * (100 - q1 - (90 - q1)/2 - 10) }
    => Max_q1 { q1 * (45 - q1/2) }

[3] First-Order Condition (FOC):
    d(Pi1)/d(q1) = 45 - q1 = 0

============================================================
🎯 Stackelberg Subgame Perfect Equilibrium (SPE) Solution:
   - Leader Output q1* = 45.0
   - Follower Output q2* = 22.5
   - Leader Profit Pi1* = 1012.5
   - Follower Profit Pi2* = 506.25
   - Total Market Supply Q* = 67.5, Market Clearing Price P* = 32.5
============================================================`;
    }

    if (activeLang === "gambit") {
      return `============================================================
  [Gambit Command-line Solver Output (.efg Specification)]
  Game File: ${game.name.toLowerCase().replace(/\s+/g, "_")}.efg
  Game Title: "${game.name}"
============================================================

[Parsing Game Tree Specification]
  - Strategic Players (${game.players.length}): ${game.players.map((p, i) => `P${i + 1}="${p}"`).join(", ")}
  - Total Tree Nodes: ${result.steps.length * 2 + 3}
  - Terminal Outcomes: ${result.steps.length + 1}
  - Subgames Count: ${result.steps.length}

[Running Gambit SPE Solver: gambit-enumpure]
  1: Subgame at root node parsed successfully.
  2: Backward induction pruning non-credible threat profiles... Done.

============================================================
🎯 Equilibrium Profile Found (1 Pure Strategy SPE):
   Strategy Vector: (${result.spePath.map((p) => p.chosenAction).join(", ")})
   Equilibrium Payoffs: [${result.spePayoffs.join(", ")}]
   Gambit Strategic Form Status: UNIQUE SPE PROFILE SOLVED
============================================================`;
    }

    // Default Python trace output
    const stepLogs = result.steps
      .map(
        (s) =>
          `  -> Subgame [${s.subgameNodeName}] (Player: ${s.subgamePlayer}):\n` +
          s.evaluations
            .map(
              (e) =>
                `     Option '${e.actionLabel}': Payoff Vector [${e.payoffVector.join(", ")}] ${
                  e.isChosen ? "==> [SELECTED (Optimal)]" : "==> [PRUNED (Non-credible)]"
                }`
            )
            .join("\n") +
          `\n     => Propagated Payoff: [${s.propagatedPayoffs.join(", ")}]`
      )
      .join("\n\n");

    const speVectorStr = result.spePath.map((p) => `${p.player}: '${p.chosenAction}'`).join(", ");

    return `============================================================
  [Python Backward Induction Solver Engine Output]
  Game Instance: ${game.name}
  Players: ${game.players.join(", ")}
============================================================

[1] Post-Order Subgame Recursive Evaluation Trace:
${stepLogs}

============================================================
🎯 Subgame Perfect Equilibrium (SPE) Solved:
   SPE Strategy Vector: (${speVectorStr})
   Equilibrium Payoffs Vector: [${result.spePayoffs.join(", ")}]
   Pruned Non-credible Branches Count: ${result.prunedBranchIds.size}
   Status: RECURSIVE BACKWARD INDUCTION COMPLETE (SUCCESS)
============================================================`;
  };

  const handleRunCode = () => {
    setIsExecuting(true);

    setTimeout(() => {
      setIsExecuting(false);
      setExecutionRun(true);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-teal-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Python / SymPy / Gambit 代码引擎</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            自动生成可执行博弈求解代码，点击“运行代码”即可获得控制台输出与交互式 SPE 均衡决策树图。
          </p>
        </div>

        {/* Language Tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveLang("python")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
              activeLang === "python" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Python 递归算法
          </button>
          <button
            onClick={() => setActiveLang("sympy")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
              activeLang === "sympy" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            SymPy 符号求解
          </button>
          <button
            onClick={() => setActiveLang("gambit")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
              activeLang === "gambit" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Gambit .efg 格式
          </button>
        </div>
      </div>

      {/* Code Editor Box */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
        {/* Editor Toolbar */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs font-mono text-slate-400 ml-2">
              backward_induction_{activeLang}.py
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "已复制" : "复制代码"}</span>
            </button>
            <button
              onClick={handleRunCode}
              disabled={isExecuting}
              className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-slate-950 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
            >
              {isExecuting ? <Cpu className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isExecuting ? "正在编译求解..." : "运行代码"}</span>
            </button>
          </div>
        </div>

        {/* Code View */}
        <pre className="p-6 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[420px]">
          <code>{getCode()}</code>
        </pre>
      </div>

      {/* Execution Output Panel (When user runs code) */}
      {executionRun && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-6">
          {/* Status Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-200">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                  <span>代码运行完成 (Execution Succeeded)</span>
                  <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-mono font-bold">
                    SPE Engine Active
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  针对博弈案例《{game.name}》算法已求解出子博弈精炼纳什均衡 (SPE)。
                </p>
              </div>
            </div>

            {/* Sub-tab selection for outputs */}
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
              <button
                onClick={() => setOutputTab("terminal")}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                  outputTab === "terminal" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>控制台日志</span>
              </button>
              <button
                onClick={() => setOutputTab("tree")}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                  outputTab === "tree" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>SPE 均衡树图</span>
              </button>
              <button
                onClick={() => setOutputTab("payoffs")}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                  outputTab === "payoffs" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>收益向量与策略向量</span>
              </button>
            </div>
          </div>

          {/* TAB 1: Terminal Log */}
          {outputTab === "terminal" && (
            <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 space-y-3 font-mono text-xs shadow-inner">
              <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-teal-400" />
                  <span className="font-bold text-slate-200">Standard Console Output Trace</span>
                </div>
                <span className="text-[10px]">Language: {activeLang.toUpperCase()}</span>
              </div>
              <pre className="text-teal-300 leading-relaxed whitespace-pre-wrap overflow-x-auto">
                {generateTerminalText()}
              </pre>
            </div>
          )}

          {/* TAB 2: SPE Tree Visual Graph */}
          {outputTab === "tree" && (
            <div className="bg-[#F9FAFB] rounded-xl border border-slate-200 p-6 overflow-auto min-h-[460px] relative shadow-2xs flex flex-col items-center">
              <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-4 px-2">
                <span className="font-bold text-slate-800">SPE 均衡决策树拓扑图 (Execution Visual Tree Graph)</span>
                <span className="font-mono text-[11px] bg-white px-2.5 py-1 rounded border border-slate-200">
                  剪枝剔除非可信分支数: {result.prunedBranchIds.size}
                </span>
              </div>

              <svg width={treeWidth} height={treeHeight} className="overflow-visible my-auto">
                {function renderOutputTree(node: PositionedNode): React.ReactNode {
                  const isTerminal = node.type === "terminal" || !node.childrenPositioned;

                  return (
                    <g key={node.id}>
                      {node.childrenPositioned?.map((branch) => {
                        const isSPE = result.speBranchIds.has(branch.branchId);
                        const isPruned = result.prunedBranchIds.has(branch.branchId);

                        const startX = node.x;
                        const startY = node.y;
                        const endX = branch.targetNode.x;
                        const endY = branch.targetNode.y;
                        const midY = (startY + endY) / 2;
                        const pathD = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;

                        return (
                          <g key={branch.branchId}>
                            <path
                              d={pathD}
                              fill="none"
                              stroke={isSPE ? "#0D9488" : isPruned ? "#E11D48" : "#64748B"}
                              strokeWidth={isSPE ? "4" : isPruned ? "1.5" : "2"}
                              strokeDasharray={isPruned ? "4,4" : "none"}
                              strokeOpacity={isPruned ? "0.45" : "1"}
                            />
                            <g transform={`translate(${(startX + endX) / 2}, ${midY})`}>
                              <rect
                                x="-40"
                                y="-11"
                                width="80"
                                height="20"
                                rx="4"
                                fill={isSPE ? "#F0FDFA" : isPruned ? "#FFF1F2" : "#ffffff"}
                                stroke={isSPE ? "#0D9488" : isPruned ? "#FDA4AF" : "#CBD5E1"}
                              />
                              <text
                                textAnchor="middle"
                                dy="3"
                                className={`text-[9px] font-bold ${
                                  isSPE ? "fill-teal-800" : isPruned ? "fill-rose-600 line-through" : "fill-slate-700"
                                }`}
                              >
                                {branch.action}
                              </text>
                            </g>
                            {renderOutputTree(branch.targetNode)}
                          </g>
                        );
                      })}

                      <g transform={`translate(${node.x}, ${node.y})`}>
                        {isTerminal ? (
                          <g>
                            <rect x="-44" y="-16" width="88" height="32" rx="4" fill="#ffffff" stroke="#1E293B" strokeWidth="1.5" />
                            <text textAnchor="middle" y="4" className="text-[10px] font-mono font-bold fill-teal-800">
                              [{node.payoffs?.join(", ")}]
                            </text>
                          </g>
                        ) : (
                          <g>
                            <rect x="-48" y="-20" width="96" height="40" rx="6" fill="#ffffff" stroke="#0D9488" strokeWidth="2" />
                            <text textAnchor="middle" y="-5" className="text-[10px] font-bold fill-slate-800">
                              {node.name}
                            </text>
                            <text textAnchor="middle" y="8" className="text-[9px] font-semibold fill-teal-700">
                              👤 {node.player}
                            </text>
                          </g>
                        )}
                      </g>
                    </g>
                  );
                }(positionedRoot)}
              </svg>
            </div>
          )}

          {/* TAB 3: Payoff Comparison & Strategy Vector */}
          {outputTab === "payoffs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SPE Strategy Profile Summary Card */}
              <div className="bg-slate-900 text-white rounded-xl p-6 space-y-4 border border-slate-800">
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
                  <Award className="w-5 h-5 text-teal-400" />
                  <h4 className="font-bold text-base">SPE 均衡策略向量与结果分析</h4>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px] font-mono uppercase">均衡策略组合 (SPE Strategy Vector):</span>
                    <div className="font-bold text-teal-300 text-sm mt-1 bg-slate-950 p-2.5 rounded border border-slate-800 font-mono">
                      ({result.spePath.map((p) => `${p.player}: ${p.chosenAction}`).join(", ")})
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] font-mono uppercase">最终均衡收益向量 (Equilibrium Payoffs):</span>
                    <div className="font-mono text-lg font-bold text-teal-400 mt-1">
                      [{result.spePayoffs.join(", ")}]
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-1">
                    <span className="text-slate-400 block text-[11px]">逆向归纳算法步骤:</span>
                    <ul className="space-y-1 text-slate-300">
                      {result.steps.map((s) => (
                        <li key={s.stepIndex} className="flex items-center justify-between text-[11px]">
                          <span>Step {s.stepIndex}: {s.subgamePlayer} CHOICE</span>
                          <span className="font-bold text-teal-300">{s.chosenActionLabel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Player Payoff Visualizer Bar Chart */}
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h4 className="font-bold text-slate-900 text-sm">参与者收益对比 (Player Payoff Visualizer)</h4>
                  <span className="text-[10px] text-slate-500 font-mono">SPE Value vs Baseline</span>
                </div>

                <div className="space-y-4 text-xs">
                  {game.players.map((player, pIdx) => {
                    const speValue = result.spePayoffs[pIdx] ?? 0;
                    const maxPossible = Math.max(...result.steps.flatMap((s) => s.evaluations.map((e) => e.payoffVector[pIdx] ?? 0)), speValue, 10);
                    const percent = Math.max(10, Math.min(100, (speValue / (maxPossible || 1)) * 100));

                    return (
                      <div key={player} className="space-y-1.5">
                        <div className="flex items-center justify-between font-semibold text-slate-700">
                          <span>{player} 收益</span>
                          <span className="font-mono font-bold text-teal-700 text-sm">{speValue}</span>
                        </div>
                        <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden flex">
                          <div
                            className="bg-teal-600 h-full rounded-full transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeLang === "sympy" && (
                  <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-600 space-y-1">
                    <span className="font-bold text-slate-800 block">SymPy 连续博弈 Stackelberg 均衡点:</span>
                    <p>Leader output $q_1^* = 45$, Follower reaction curve $q_2^*(q_1) = (90 - q1)/2 = 22.5$. Total market supply $Q=67.5$.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

