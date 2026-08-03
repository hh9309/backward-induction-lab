import { GameNode, InductionResult, InductionStep, BranchEvaluation } from "../types/game";

/**
 * Gets player index (0-based) from player string, e.g. "玩家 1" -> 0, "玩家 2" -> 1
 */
export function getPlayerIndex(playerName: string, playersList: string[]): number {
  if (!playerName) return 0;
  const idx = playersList.findIndex(
    (p) => p.toLowerCase().includes(playerName.toLowerCase()) || playerName.toLowerCase().includes(p.toLowerCase())
  );
  if (idx !== -1) return idx;

  // Fallback heuristic: check numbers in string, e.g. "玩家1", "Player 2", "进入者" vs "在位者"
  if (playerName.includes("1") || playerName.includes("一") || playerName.includes("进入者") || playerName.includes("领头羊") || playerName.includes("海盗A")) return 0;
  if (playerName.includes("2") || playerName.includes("二") || playerName.includes("在位者") || playerName.includes("跟随者") || playerName.includes("海盗B")) return 1;
  if (playerName.includes("3") || playerName.includes("三") || playerName.includes("海盗C")) return 2;
  if (playerName.includes("4") || playerName.includes("四") || playerName.includes("海盗D")) return 3;
  if (playerName.includes("5") || playerName.includes("五") || playerName.includes("海盗E")) return 4;

  return 0;
}

/**
 * Solves any finite game tree using Backward Induction (逆向归纳法)
 */
export function solveBackwardInduction(rootNode: GameNode, playersList: string[]): InductionResult {
  const steps: InductionStep[] = [];
  const propagatedPayoffsMap = new Map<string, number[]>();
  const prunedBranchIds = new Set<string>();
  const speBranchIds = new Set<string>();
  const nodeBestBranchMap = new Map<string, { branchId: string; targetNodeId: string; actionLabel: string }>();

  // 1. Post-order traversal to get nodes bottom-up
  const postOrderNodes: GameNode[] = [];

  function traversePostOrder(node: GameNode) {
    if (node.type !== "terminal" && node.children) {
      for (const branch of node.children) {
        traversePostOrder(branch.targetNode);
      }
    }
    postOrderNodes.push(node);
  }

  traversePostOrder(rootNode);

  // 2. Solve bottom-up
  let stepCounter = 1;

  for (const node of postOrderNodes) {
    if (node.type === "terminal") {
      // Terminal node payoff is fixed
      propagatedPayoffsMap.set(node.id, node.payoffs || [0, 0]);
      continue;
    }

    if (node.type === "chance" && node.children) {
      // Calculate expected payoffs
      const numPlayers = playersList.length || 2;
      const expectedPayoffs = new Array(numPlayers).fill(0);

      for (const branch of node.children) {
        const prob = branch.probability ?? 1 / node.children.length;
        const childPayoffs = propagatedPayoffsMap.get(branch.targetNode.id) || new Array(numPlayers).fill(0);
        for (let i = 0; i < numPlayers; i++) {
          expectedPayoffs[i] += prob * (childPayoffs[i] || 0);
        }
      }

      propagatedPayoffsMap.set(node.id, expectedPayoffs);
      continue;
    }

    if (node.type === "decision" && node.children && node.children.length > 0) {
      const pIdx = getPlayerIndex(node.player, playersList);
      const evaluations: BranchEvaluation[] = [];

      let maxPayoff = -Infinity;
      let bestBranch = node.children[0];

      for (const branch of node.children) {
        const childPayoffs = propagatedPayoffsMap.get(branch.targetNode.id) || [0, 0];
        const playerPayoff = childPayoffs[pIdx] ?? 0;

        if (playerPayoff > maxPayoff) {
          maxPayoff = playerPayoff;
          bestBranch = branch;
        }
      }

      // Record evaluations and prune non-best branches
      const stepPrunedBranchIds: string[] = [];
      const stepPrunedNodeIds: string[] = [];

      for (const branch of node.children) {
        const childPayoffs = propagatedPayoffsMap.get(branch.targetNode.id) || [0, 0];
        const isChosen = branch.id === bestBranch.id;

        evaluations.push({
          branchId: branch.id,
          actionLabel: branch.action,
          payoffVector: childPayoffs,
          isChosen,
          reason: isChosen
            ? `${node.player} 在此阶段选择 '${branch.action}' 可获得最高收益 ${childPayoffs[pIdx] ?? 0}`
            : `${node.player} 放弃 '${branch.action}' (收益 ${childPayoffs[pIdx] ?? 0} < 最优收益 ${maxPayoff})`,
        });

        if (!isChosen) {
          prunedBranchIds.add(branch.id);
          stepPrunedBranchIds.push(branch.id);
          stepPrunedNodeIds.push(branch.targetNode.id);
        }
      }

      // Store best choice for this node
      nodeBestBranchMap.set(node.id, {
        branchId: bestBranch.id,
        targetNodeId: bestBranch.targetNode.id,
        actionLabel: bestBranch.action,
      });

      const bestPayoffs = propagatedPayoffsMap.get(bestBranch.targetNode.id) || [0, 0];
      propagatedPayoffsMap.set(node.id, bestPayoffs);

      // Generate human-readable explanation for this step
      const stepTitle = `步骤 ${stepCounter}: 子博弈决策解析 [${node.name || node.player}]`;
      const desc = `${node.player} 在节点 "${node.name}" 比较选项：${evaluations
        .map((e) => `'${e.actionLabel}' (收益向量: [${e.payoffVector.join(", ")}])`)
        .join(" vs ")}。由于 ${node.player} 追求自身收益最大化 (第 ${pIdx + 1} 维)，最优决策为 '${
        bestBranch.action
      }'，其余分支被逆向剪枝。`;

      steps.push({
        stepIndex: stepCounter++,
        title: stepTitle,
        subgameNodeId: node.id,
        subgameNodeName: node.name,
        subgamePlayer: node.player,
        description: desc,
        evaluations,
        chosenBranchId: bestBranch.id,
        chosenActionLabel: bestBranch.action,
        propagatedPayoffs: bestPayoffs,
        prunedBranchIds: stepPrunedBranchIds,
        prunedNodeIds: stepPrunedNodeIds,
        activeSPEPathBranchIds: [bestBranch.id],
      });
    }
  }

  // 3. Trace SPE Path from root down
  const spePath: { nodeId: string; player: string; chosenAction: string; targetNodeId: string }[] = [];
  let currNode: GameNode | undefined = rootNode;

  while (currNode && currNode.type === "decision") {
    const best = nodeBestBranchMap.get(currNode.id);
    if (!best) break;

    speBranchIds.add(best.branchId);
    spePath.push({
      nodeId: currNode.id,
      player: currNode.player,
      chosenAction: best.actionLabel,
      targetNodeId: best.targetNodeId,
    });

    // Move to child
    const nextBranch = currNode.children?.find((b) => b.id === best.branchId);
    currNode = nextBranch?.targetNode;
  }

  const spePayoffs = propagatedPayoffsMap.get(rootNode.id) || [0, 0];

  return {
    steps,
    spePath,
    spePayoffs,
    prunedBranchIds,
    speBranchIds,
    propagatedPayoffsMap,
  };
}
