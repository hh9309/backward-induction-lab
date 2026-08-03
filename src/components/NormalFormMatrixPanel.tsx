import React, { useState } from "react";
import { GameDefinition } from "../types/game";
import { computeNormalForm } from "../utils/normalForm";
import { Table, Sparkles, Info, Star, HelpCircle } from "lucide-react";

interface NormalFormMatrixPanelProps {
  game: GameDefinition;
  speBranchIds?: Set<string>;
}

export const NormalFormMatrixPanel: React.FC<NormalFormMatrixPanelProps> = ({
  game,
  speBranchIds = new Set(),
}) => {
  const [hoveredCell, setHoveredCell] = useState<{
    rIdx: number;
    cIdx: number;
    path: string[];
    payoffs: number[];
  } | null>(null);

  const normalForm = computeNormalForm(game.rootNode, game.players, speBranchIds);

  const { player1Name, player2Name, player1Strategies, player2Strategies, matrix } = normalForm;

  return (
    <div className="w-full lg:w-[380px] xl:w-[420px] bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4 shrink-0 font-sans">
      {/* Panel Header */}
      <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
            <Table className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">策略式形式 (收益矩阵)</h3>
            <p className="text-[11px] text-slate-500">Normal-Form Matrix Representation</p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
          2D Matrix
        </span>
      </div>

      {/* Players Axis Tag */}
      <div className="flex items-center justify-between text-xs font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-700">
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block" />
          <span>行玩家 (Row): <strong className="text-slate-900">{player1Name}</strong></span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block" />
          <span>列玩家 (Col): <strong className="text-teal-800">{player2Name}</strong></span>
        </div>
      </div>

      {/* Matrix Grid Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg bg-slate-50/50 p-1">
        <table className="w-full text-center border-collapse text-xs">
          <thead>
            <tr>
              {/* Top-Left Empty Header Cell */}
              <th className="p-2 border border-slate-200/80 bg-slate-100/80 text-[10px] text-slate-500 font-mono font-semibold">
                {player1Name} \ {player2Name}
              </th>
              {/* Column Player Strategies */}
              {player2Strategies.map((s2) => (
                <th
                  key={s2.id}
                  className="p-2 border border-slate-200/80 bg-teal-50/60 text-teal-900 font-bold text-[11px] max-w-[100px] truncate"
                  title={`${player2Name} 策略: ${s2.label}`}
                >
                  {s2.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {player1Strategies.map((s1, rIdx) => (
              <tr key={s1.id}>
                {/* Row Player Strategy Label */}
                <td
                  className="p-2 border border-slate-200/80 bg-slate-100/80 font-bold text-slate-800 text-[11px] max-w-[100px] truncate"
                  title={`${player1Name} 策略: ${s1.label}`}
                >
                  {s1.label}
                </td>

                {/* Matrix Payoff Cells */}
                {player2Strategies.map((s2, cIdx) => {
                  const cell = matrix[rIdx][cIdx];
                  const isSpe = cell.isSPE;

                  return (
                    <td
                      key={s2.id}
                      onMouseEnter={() =>
                        setHoveredCell({
                          rIdx,
                          cIdx,
                          path: cell.pathDescription,
                          payoffs: cell.payoffs,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`p-2.5 border transition-all cursor-pointer relative ${
                        isSpe
                          ? "bg-teal-50/90 border-teal-400 font-bold ring-1 ring-teal-500/40 shadow-xs"
                          : "bg-white border-slate-200/90 hover:bg-slate-100/80"
                      }`}
                    >
                      {/* SPE Star Badge */}
                      {isSpe && (
                        <span className="absolute -top-1.5 -right-1 bg-teal-600 text-white text-[8px] font-bold px-1 rounded-xs shadow-2xs flex items-center space-x-0.5">
                          <Star className="w-2 h-2 fill-current" />
                          <span>SPE</span>
                        </span>
                      )}

                      {/* Payoff Pair [u1, u2] */}
                      <div className="font-mono text-xs flex items-center justify-center space-x-1">
                        <span className="text-slate-900 font-bold">
                          {cell.payoffs[0] ?? 0}
                        </span>
                        <span className="text-slate-400 font-sans">,</span>
                        <span className="text-teal-700 font-bold">
                          {cell.payoffs[1] ?? 0}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Dynamic Hover/Selection Details */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs space-y-1">
        {hoveredCell ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-800">
                组合: ({player1Strategies[hoveredCell.rIdx].label}, {player2Strategies[hoveredCell.cIdx].label})
              </span>
              <span className="font-mono font-bold text-teal-700">
                收益: [{hoveredCell.payoffs.join(", ")}]
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono leading-tight">
              推导拓扑路径: {hoveredCell.path.join(" ➔ ") || "默认终局"}
            </p>
          </div>
        ) : (
          <div className="flex items-center space-x-1.5 text-slate-500 text-[11px]">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>鼠标悬停于单元格上可查看对应树分支推导路径。</span>
          </div>
        )}
      </div>

      {/* Explanatory Note */}
      <div className="text-[10px] text-slate-500 space-y-1 bg-amber-50/50 border border-amber-200/60 p-2.5 rounded-lg">
        <div className="font-bold text-amber-900 flex items-center space-x-1">
          <Sparkles className="w-3 h-3 text-amber-600" />
          <span>博弈表达等价性说明 (Equivalence):</span>
        </div>
        <p className="leading-relaxed">
          策略式形式将展开型树状图中的条件决策规整为纯策略组合 $S_1 \times S_2$。标注带 <strong className="text-teal-700">SPE</strong> 的单元格为通过逆向归纳法求得的子博弈精炼纳什均衡。
        </p>
      </div>
    </div>
  );
};
