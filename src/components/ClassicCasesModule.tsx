import React, { useState } from "react";
import { GameDefinition } from "../types/game";
import { CLASSIC_CASES, createPiratesGame, createCentipedeGame } from "../data/classicCases";
import { PlayCircle, ArrowRight, ShieldAlert, Sparkles, Scale, RefreshCw } from "lucide-react";

interface ClassicCasesModuleProps {
  onSelectAndLoadGame: (game: GameDefinition) => void;
}

export const ClassicCasesModule: React.FC<ClassicCasesModuleProps> = ({ onSelectAndLoadGame }) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("entry_deterrence");

  // Custom parameters for dynamic case generation
  const [piratesCount, setPiratesCount] = useState<number>(5);
  const [centipedeRounds, setCentipedeRounds] = useState<number>(4);

  // Active definition
  const getActiveGame = (): GameDefinition => {
    if (selectedCaseId === "pirate_game") return createPiratesGame(piratesCount);
    if (selectedCaseId === "centipede_game") return createCentipedeGame(centipedeRounds);
    return CLASSIC_CASES.find((c) => c.id === selectedCaseId) || CLASSIC_CASES[0];
  };

  const activeGame = getActiveGame();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs">
        <div className="flex items-center space-x-2">
          <PlayCircle className="w-5 h-5 text-teal-600" />
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">经典动态博弈案例库 (Classic Dynamic Games)</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          精选经济学与博弈论经典案例，支持参数动态调整与理性推导实验对比。
        </p>
      </div>

      {/* Case Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CLASSIC_CASES.map((c) => {
          const isSelected = selectedCaseId === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCaseId(c.id)}
              className={`p-5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? "bg-slate-900 text-white border-slate-900 shadow-md"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:shadow-2xs"
              }`}
            >
              <div className="space-y-1">
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                    isSelected ? "bg-teal-500 text-slate-950" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  经典模型
                </span>
                <h3 className="font-bold text-base mt-2">{c.name}</h3>
                <p className={`text-xs ${isSelected ? "text-slate-300" : "text-slate-500"} line-clamp-2`}>
                  {c.subtitle}
                </p>
              </div>

              <div className="mt-4 flex items-center text-xs font-bold space-x-1">
                <span>进入探索</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Case Deep Dive Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6 shadow-2xs">
        {/* Case Title & Quick Action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-slate-900">{activeGame.name}</h3>
            <p className="text-xs text-slate-500">{activeGame.description}</p>
          </div>

          <button
            onClick={() => onSelectAndLoadGame(activeGame)}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg transition-all shadow-2xs flex items-center space-x-2 shrink-0"
          >
            <span>载入沙盒与逆向剪枝动画</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Parameter Controls (for Pirate / Centipede) */}
        {selectedCaseId === "pirate_game" && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span>海盗人数参数配置 (Dynamic Pirate Count):</span>
              <span className="text-emerald-700 font-mono font-bold">{piratesCount} 人</span>
            </label>
            <div className="flex items-center space-x-3">
              {[3, 4, 5].map((count) => (
                <button
                  key={count}
                  onClick={() => setPiratesCount(count)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    piratesCount === count
                      ? "bg-slate-800 text-white border-slate-800 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {count} 人分金模型
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              增加海盗人数将动态生成更深层级的投票剥削博弈树。
            </p>
          </div>
        )}

        {selectedCaseId === "centipede_game" && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span>蜈蚣博弈轮数配置 (Centipede Rounds):</span>
              <span className="text-emerald-700 font-mono font-bold">{centipedeRounds} 轮</span>
            </label>
            <div className="flex items-center space-x-3">
              {[2, 3, 4].map((r) => (
                <button
                  key={r}
                  onClick={() => setCentipedeRounds(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    centipedeRounds === r
                      ? "bg-slate-800 text-white border-slate-800 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {r} 轮博弈
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Theoretical Background Cards Grid */}
        {activeGame.theoryBackground && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Box 1: SPE Explanation */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-5 space-y-2 text-xs">
              <div className="font-bold text-emerald-950 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>SPE 子博弈精炼解分析</span>
              </div>
              <p className="text-emerald-900 leading-relaxed">
                {activeGame.theoryBackground.speDescription}
              </p>
            </div>

            {/* Box 2: Non-credible Threat / Paradox */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-5 space-y-2 text-xs">
              <div className="font-bold text-amber-950 flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>不可信威胁与博弈悖论诊断</span>
              </div>
              <p className="text-amber-900 leading-relaxed">
                {activeGame.theoryBackground.credibleThreatAnalysis}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
