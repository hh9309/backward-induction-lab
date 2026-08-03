import React from "react";
import { ActiveModule, GameDefinition } from "../types/game";
import {
  GitBranch,
  BookOpen,
  Sliders,
  Sparkles,
  Code2,
  FileText,
  PlayCircle,
  ChevronDown,
} from "lucide-react";

interface HeaderProps {
  activeModule: ActiveModule;
  setActiveModule: (module: ActiveModule) => void;
  currentGame: GameDefinition;
  allGames: GameDefinition[];
  onSelectGame: (game: GameDefinition) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  setActiveModule,
  currentGame,
  allGames,
  onSelectGame,
}) => {
  const modules: { id: ActiveModule; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "sandbox", label: "1. 树状沙盒", icon: <GitBranch className="w-4 h-4" /> },
    { id: "step_pruning", label: "2. 步进剪枝", icon: <Sliders className="w-4 h-4" />, badge: "核心动画" },
    { id: "classic_cases", label: "3. 案例库", icon: <PlayCircle className="w-4 h-4" /> },
    { id: "theory", label: "4. 博弈理论", icon: <BookOpen className="w-4 h-4" /> },
    { id: "code_engine", label: "5. 代码引擎", icon: <Code2 className="w-4 h-4" /> },
    { id: "ai_diagnosis", label: "6. AI 结构诊断", icon: <Sparkles className="w-4 h-4" /> },
    { id: "decision_report", label: "7. 决策报告", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Geometric Icon */}
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 bg-slate-900 flex items-center justify-center rounded-sm shrink-0 shadow-xs">
              <div className="w-4 h-4 border-2 border-teal-400 rotate-45" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-tight">
                动态博弈与逆向归纳法实验室
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-medium">
                Backward Induction Research Laboratory
              </p>
            </div>
          </div>

          {/* Preset Game Selector & Engine Status */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:inline-flex items-center px-3 py-1 bg-teal-50 text-teal-700 text-xs font-mono border border-teal-100 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mr-2 animate-pulse" />
              SPE Engine Active
            </div>

            <div className="relative group">
              <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors shadow-2xs">
                <span className="text-slate-400">案例:</span>
                <span className="text-slate-900 font-bold">{currentGame.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>
              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 p-1">
                <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  预设经典案例库
                </div>
                {allGames.map((game) => (
                  <button
                    key={game.id}
                    onClick={() => onSelectGame(game)}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors flex flex-col space-y-0.5 ${
                      currentGame.id === game.id
                        ? "bg-teal-50 text-teal-800 font-bold border border-teal-100"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-semibold">{game.name}</span>
                    <span className="text-[10px] text-slate-400 line-clamp-1">{game.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Module Nav Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-2 scrollbar-none border-t border-slate-100 pt-1">
          {modules.map((m) => {
            const isActive = activeModule === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setActiveModule(m.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs font-semibold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
                {m.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                      isActive ? "bg-teal-500 text-slate-950" : "bg-teal-100 text-teal-800"
                    }`}
                  >
                    {m.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
