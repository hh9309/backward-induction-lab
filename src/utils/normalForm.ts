import { GameNode } from "../types/game";
import { getPlayerIndex } from "./backwardInduction";

export interface StrategyOption {
  id: string;
  label: string;
  actionMap: Record<string, string>; // nodeId -> chosen action label
}

export interface MatrixCell {
  payoffs: number[];
  isSPE: boolean;
  pathDescription: string[];
}

export interface NormalFormResult {
  player1Name: string;
  player2Name: string;
  player1Strategies: StrategyOption[];
  player2Strategies: StrategyOption[];
  matrix: MatrixCell[][]; // row (P1) x col (P2)
}

/**
 * Computes Normal-Form Strategy Matrix from Extensive Game Tree
 */
export function computeNormalForm(
  rootNode: GameNode,
  playersList: string[],
  speBranchIds: Set<string> = new Set()
): NormalFormResult {
  const p1Name = playersList[0] || "玩家 1";
  const p2Name = playersList[1] || "玩家 2";

  // 1. Collect decision nodes for P1 and P2
  const p1Nodes: GameNode[] = [];
  const p2Nodes: GameNode[] = [];

  function collectNodes(node: GameNode) {
    if (node.type === "decision") {
      const idx = getPlayerIndex(node.player, playersList);
      if (idx === 0) {
        if (!p1Nodes.some((n) => n.id === node.id)) p1Nodes.push(node);
      } else if (idx === 1) {
        if (!p2Nodes.some((n) => n.id === node.id)) p2Nodes.push(node);
      }
      if (node.children) {
        for (const child of node.children) {
          collectNodes(child.targetNode);
        }
      }
    } else if (node.type === "chance" && node.children) {
      for (const child of node.children) {
        collectNodes(child.targetNode);
      }
    }
  }

  collectNodes(rootNode);

  // 2. Generate Cartesian product of strategies for a list of nodes
  function buildStrategies(nodes: GameNode[], playerPrefix: string): StrategyOption[] {
    if (nodes.length === 0) {
      return [{ id: `${playerPrefix}_default`, label: "默认行动", actionMap: {} }];
    }

    // Limit nodes to at most 3 to prevent exponential explosion
    const activeNodes = nodes.slice(0, 3);

    let combinations: { actionMap: Record<string, string>; labels: string[] }[] = [
      { actionMap: {}, labels: [] },
    ];

    for (const node of activeNodes) {
      const children = node.children || [];
      if (children.length === 0) continue;

      const newCombos: { actionMap: Record<string, string>; labels: string[] }[] = [];
      for (const combo of combinations) {
        for (const branch of children) {
          const actionLabel = branch.action;
          const nodeContextLabel = activeNodes.length > 1 ? `${actionLabel}` : actionLabel;

          newCombos.push({
            actionMap: { ...combo.actionMap, [node.id]: actionLabel },
            labels: [...combo.labels, nodeContextLabel],
          });
        }
      }
      combinations = newCombos;
    }

    return combinations.map((c, idx) => ({
      id: `${playerPrefix}_strat_${idx}`,
      label: c.labels.length > 1 ? `(${c.labels.join(", ")})` : c.labels[0] || "默认",
      actionMap: c.actionMap,
    }));
  }

  const p1Strats = buildStrategies(p1Nodes, "p1");
  const p2Strats = buildStrategies(p2Nodes, "p2");

  // 3. Simulate outcome for strategy pair (s1, s2)
  function evaluateOutcome(
    node: GameNode,
    s1Map: Record<string, string>,
    s2Map: Record<string, string>,
    path: string[],
    spePathCount: { count: number; totalDepth: number }
  ): { payoffs: number[]; path: string[]; isSPE: boolean } {
    if (node.type === "terminal") {
      const isSPE = spePathCount.count > 0 && spePathCount.count === spePathCount.totalDepth;
      return {
        payoffs: node.payoffs || [0, 0],
        path,
        isSPE,
      };
    }

    if (node.type === "chance" && node.children) {
      const numPlayers = playersList.length || 2;
      const expectedPayoffs = new Array(numPlayers).fill(0);
      let isSPE = true;

      for (const branch of node.children) {
        const prob = branch.probability ?? 1 / node.children.length;
        const res = evaluateOutcome(branch.targetNode, s1Map, s2Map, [...path, branch.action], spePathCount);
        for (let i = 0; i < numPlayers; i++) {
          expectedPayoffs[i] += prob * (res.payoffs[i] || 0);
        }
        if (!res.isSPE) isSPE = false;
      }

      return { payoffs: expectedPayoffs, path, isSPE };
    }

    if (node.type === "decision" && node.children && node.children.length > 0) {
      const pIdx = getPlayerIndex(node.player, playersList);
      const actionMap = pIdx === 0 ? s1Map : s2Map;
      const chosenAction = actionMap[node.id] || node.children[0].action;

      const chosenBranch =
        node.children.find((b) => b.action === chosenAction) || node.children[0];

      const isSpeBranch = speBranchIds.has(chosenBranch.id);
      const newSpeCount = {
        count: spePathCount.count + (isSpeBranch ? 1 : 0),
        totalDepth: spePathCount.totalDepth + 1,
      };

      return evaluateOutcome(
        chosenBranch.targetNode,
        s1Map,
        s2Map,
        [...path, `${node.player}:${chosenBranch.action}`],
        newSpeCount
      );
    }

    return { payoffs: [0, 0], path, isSPE: false };
  }

  // 4. Populate Matrix
  const matrix: MatrixCell[][] = p1Strats.map((s1) => {
    return p2Strats.map((s2) => {
      const result = evaluateOutcome(rootNode, s1.actionMap, s2.actionMap, [], {
        count: 0,
        totalDepth: 0,
      });

      return {
        payoffs: result.payoffs,
        isSPE: result.isSPE,
        pathDescription: result.path,
      };
    });
  });

  return {
    player1Name: p1Name,
    player2Name: p2Name,
    player1Strategies: p1Strats,
    player2Strategies: p2Strats,
    matrix,
  };
}
