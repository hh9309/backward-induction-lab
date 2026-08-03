/**
 * Dynamic Game & Backward Induction Lab Type Definitions
 */

export type NodeType = "decision" | "chance" | "terminal";

export interface GameBranch {
  id: string;
  action: string;
  probability?: number; // Used if parent node is "chance"
  targetNode: GameNode;
  color?: string;
}

export interface GameNode {
  id: string;
  name: string;
  player: string; // e.g. "玩家 1", "进入者", "在位者", "自然", or "Terminal"
  type: NodeType;
  payoffs?: number[]; // Payoff vector [u1, u2, ...] for terminal nodes
  children?: GameBranch[];
  description?: string;
  // Layout metadata
  x?: number;
  y?: number;
  depth?: number;
}

export interface GameDefinition {
  id: string;
  name: string;
  subtitle: string;
  category: "classic" | "custom";
  description: string;
  players: string[]; // e.g. ["进入者 (Entrant)", "在位者 (Incumbent)"]
  rootNode: GameNode;
  theoryBackground?: {
    concepts: string[];
    speDescription: string;
    credibleThreatAnalysis: string;
  };
}

export interface BranchEvaluation {
  branchId: string;
  actionLabel: string;
  payoffVector: number[];
  isChosen: boolean;
  reason: string;
}

export interface InductionStep {
  stepIndex: number;
  title: string;
  subgameNodeId: string;
  subgameNodeName: string;
  subgamePlayer: string;
  description: string;
  evaluations: BranchEvaluation[];
  chosenBranchId: string;
  chosenActionLabel: string;
  propagatedPayoffs: number[];
  prunedBranchIds: string[];
  prunedNodeIds: string[];
  activeSPEPathBranchIds: string[];
}

export interface InductionResult {
  steps: InductionStep[];
  spePath: { nodeId: string; player: string; chosenAction: string; targetNodeId: string }[];
  spePayoffs: number[];
  prunedBranchIds: Set<string>;
  speBranchIds: Set<string>;
  propagatedPayoffsMap: Map<string, number[]>; // nodeId -> payoff vector after backward induction
}

export interface DiagnosisReport {
  gameName: string;
  summary: string;
  speAnalysis: string;
  threatDiagnosis: string;
  recommendations: string;
  rawMarkdown: string;
  timestamp: string;
}

export type ActiveModule =
  | "theory"
  | "sandbox"
  | "step_pruning"
  | "classic_cases"
  | "code_engine"
  | "ai_diagnosis"
  | "decision_report";
