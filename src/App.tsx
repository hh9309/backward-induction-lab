import React, { useState } from "react";
import { ActiveModule, GameDefinition, GameNode } from "./types/game";
import { CLASSIC_CASES } from "./data/classicCases";
import { solveBackwardInduction } from "./utils/backwardInduction";

import { Header } from "./components/Header";
import { TheoryModule } from "./components/TheoryModule";
import { TreeSandboxModule } from "./components/TreeSandboxModule";
import { StepPruningModule } from "./components/StepPruningModule";
import { ClassicCasesModule } from "./components/ClassicCasesModule";
import { CodeEngineModule } from "./components/CodeEngineModule";
import { AIDiagnosisModule } from "./components/AIDiagnosisModule";
import { DecisionReportModule } from "./components/DecisionReportModule";

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>("sandbox");
  const [allGames, setAllGames] = useState<GameDefinition[]>(CLASSIC_CASES);
  const [currentGame, setCurrentGame] = useState<GameDefinition>(CLASSIC_CASES[0]);

  // Compute backward induction solution for current game
  const inductionResult = solveBackwardInduction(currentGame.rootNode, currentGame.players);

  // Callback to update root node of current game (when edited in Sandbox)
  const handleUpdateGameTree = (newRoot: GameNode) => {
    const updatedGame: GameDefinition = {
      ...currentGame,
      rootNode: newRoot,
    };
    setCurrentGame(updatedGame);

    // Update in allGames if matching ID
    setAllGames((prev) =>
      prev.map((g) => (g.id === updatedGame.id ? updatedGame : g))
    );
  };

  const handleSelectGame = (game: GameDefinition) => {
    setCurrentGame(game);
  };

  const handleSelectAndLoadGame = (game: GameDefinition) => {
    setCurrentGame(game);
    setActiveModule("sandbox");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Header Navigation */}
      <Header
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        currentGame={currentGame}
        allGames={allGames}
        onSelectGame={handleSelectGame}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeModule === "theory" && <TheoryModule />}

        {activeModule === "sandbox" && (
          <TreeSandboxModule
            game={currentGame}
            onUpdateGameTree={handleUpdateGameTree}
            speBranchIds={inductionResult.speBranchIds}
            prunedBranchIds={inductionResult.prunedBranchIds}
            propagatedPayoffsMap={inductionResult.propagatedPayoffsMap}
          />
        )}

        {activeModule === "step_pruning" && <StepPruningModule game={currentGame} />}

        {activeModule === "classic_cases" && (
          <ClassicCasesModule onSelectAndLoadGame={handleSelectAndLoadGame} />
        )}

        {activeModule === "code_engine" && <CodeEngineModule game={currentGame} />}

        {activeModule === "ai_diagnosis" && <AIDiagnosisModule game={currentGame} />}

        {activeModule === "decision_report" && <DecisionReportModule game={currentGame} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-700">动态博弈与逆向归纳法实验室</span>
            <span>·</span>
            <span>Backward Induction Lab</span>
          </div>
          <div>
            完全信息动态博弈 (Dynamic Games) · 子博弈精炼纳什均衡 (SPE) · 不可信威胁剪枝
          </div>
        </div>
      </footer>
    </div>
  );
}
