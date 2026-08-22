import { GameDefinition, GameNode } from "../types/game";

function generatePythonTreeBuilder(rootNode: GameNode): string {
  const nodeStatements: string[] = [];
  const edgeStatements: string[] = [];
  const visited = new Map<string, string>();
  let counter = 1;

  function traverse(node: GameNode): string {
    if (visited.has(node.id)) {
      return visited.get(node.id)!;
    }
    const varName = `node_${counter++}`;
    visited.set(node.id, varName);

    const payoffsStr = node.payoffs ? JSON.stringify(node.payoffs) : "None";
    const nameStr = JSON.stringify(node.name);
    const playerStr = JSON.stringify(node.player);
    const typeStr = JSON.stringify(node.type);
    const descStr = JSON.stringify(node.description || "");
    const idStr = JSON.stringify(node.id);

    nodeStatements.push(
      `    ${varName} = GameNode(node_id=${idStr}, name=${nameStr}, player=${playerStr}, node_type=${typeStr}, payoffs=${payoffsStr}, description=${descStr})`
    );

    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        const childVar = traverse(child.targetNode);
        const actionStr = JSON.stringify(child.action);
        const prob = child.probability !== undefined ? child.probability : 1.0;
        edgeStatements.push(`    ${varName}.add_child(${actionStr}, ${childVar}, prob=${prob})`);
      }
    }

    return varName;
  }

  const rootVar = traverse(rootNode);

  return [
    `def build_game_tree() -> GameNode:`,
    `    # 1. 实例化博弈节点 (Game Nodes)`,
    ...nodeStatements,
    `\n    # 2. 挂载子博弈行动分支 (Edges & Branches)`,
    ...edgeStatements,
    `\n    return ${rootVar}`,
  ].join("\n");
}

export function generatePythonScript(game: GameDefinition): string {
  const treeBuilderCode = generatePythonTreeBuilder(game.rootNode);
  const gameNameEscaped = JSON.stringify(game.name);
  const playersEscaped = JSON.stringify(game.players);

  return `# ==============================================================================
# 动态博弈与逆向归纳法算法求解器 (Backward Induction Solver)
# 博弈案例: ${game.name}
# 可直接复制到本地 Python (如 Spyder / VSCode / Jupyter / CLI) 中独立运行
# ==============================================================================
from typing import List, Dict, Tuple, Optional

class GameNode:
    def __init__(self, node_id: str, name: str, player: str, node_type: str, payoffs: Optional[List[float]] = None, description: str = ""):
        self.node_id = node_id
        self.name = name
        self.player = player
        self.node_type = node_type  # 'decision', 'chance', 'terminal'
        self.payoffs = payoffs or []
        self.description = description
        self.children: List[Tuple[str, 'GameNode', float]] = []  # (action_name, child_node, probability)

    def add_child(self, action: str, child_node: 'GameNode', prob: float = 1.0):
        self.children.append((action, child_node, prob))


def backward_induction(node: GameNode, player_indices: Dict[str, int]) -> Tuple[List[float], List[str], List[Tuple[str, str, str]]]:
    """
    递归逆向归纳算法 (Backward Induction Algorithm)
    从博弈树叶子节点 (Terminal) 逆向推演至树根，剔除不可信威胁，求解 SPE 均衡。
    返回: (均衡收益向量, 推导日志列表, SPE均衡路径元组列表)
    """
    if node.node_type == 'terminal':
        return node.payoffs, [f"终局叶节点 [{node.name}] -> 终局收益: {node.payoffs}"], []

    if node.node_type == 'chance':
        num_players = len(node.children[0][1].payoffs) if (node.children and node.children[0][1].payoffs) else 2
        exp_payoffs = [0.0] * num_players
        logs = [f"概率/机会节点 [{node.name}] -> 计算期望收益:"]
        spe_path = []
        for action, child, prob in node.children:
            child_p, child_logs, child_spe = backward_induction(child, player_indices)
            logs.extend(child_logs)
            spe_path.extend(child_spe)
            for i in range(num_players):
                exp_payoffs[i] += prob * (child_p[i] if i < len(child_p) else 0.0)
        return exp_payoffs, logs, spe_path

    if node.node_type == 'decision':
        player_idx = 0
        for p, idx in player_indices.items():
            if p in node.player or node.player in p:
                player_idx = idx
                break

        best_action = None
        best_child = None
        best_payoffs = None
        best_child_spe = []
        max_player_payoff = float('-inf')
        step_logs = [f"\\n--- 子博弈决策节点: [{node.name}] (决策者: {node.player}) ---"]

        for action, child, _ in node.children:
            child_payoffs, child_logs, child_spe = backward_induction(child, player_indices)
            step_logs.extend(child_logs)
            p_val = child_payoffs[player_idx] if player_idx < len(child_payoffs) else 0.0
            step_logs.append(f"  > 评估分支 [{action}]: 得到收益向量 {child_payoffs} (决策者维收益: {p_val})")

            if p_val > max_player_payoff:
                max_player_payoff = p_val
                best_payoffs = child_payoffs
                best_action = action
                best_child = child
                best_child_spe = child_spe

        current_spe = [(node.player, best_action or "默认", best_child.name if best_child else "")] + best_child_spe
        step_logs.append(f"  ==> 逆向决策最优解: {node.player} 选择 [{best_action}], 向上逆向传递收益: {best_payoffs}")
        return best_payoffs or [0.0, 0.0], step_logs, current_spe

    return [0.0, 0.0], [], []


# ==============================================================================
# 构建当前案例博弈树 (${game.name})
# ==============================================================================

${treeBuilderCode}


# ==============================================================================
# 求解主程序入口
# ==============================================================================

GAME_NAME = ${gameNameEscaped}
PLAYERS = ${playersEscaped}

def solve_game():
    player_indices = {p: i for i, p in enumerate(PLAYERS)}
    
    print("=" * 65)
    print(f"  正在运行逆向归纳法求解器: {GAME_NAME}")
    print(f"  参与者列表: {PLAYERS}")
    print("=" * 65)

    root = build_game_tree()
    spe_payoffs, logs, spe_path = backward_induction(root, player_indices)

    print("\\n[1] 逆向剪枝与子博弈推导日志:")
    for log in logs:
        print(log)

    print("\\n" + "=" * 65)
    print("🎯 子博弈精炼纳什均衡 (SPE) 最终结果:")
    spe_str = " -> ".join([f"[{p}: {act}]" for p, act, _ in spe_path])
    print(f"  均衡策略路径: {spe_str}")
    print(f"  均衡收益向量: {spe_payoffs}")
    print(f"  完全信息动态博弈消除不可信威胁完成！")
    print("=" * 65)


if __name__ == "__main__":
    solve_game()
`;
}

export function generateGambitEFG(game: GameDefinition): string {
  let outcomeCount = 1;
  const lines: string[] = [];

  lines.push(`EFG 2 R ${JSON.stringify(game.name)} { ${game.players.map((p) => JSON.stringify(p)).join(" ")} }`);
  lines.push(`""`);
  lines.push(``);

  function getPlayerIndex(playerName: string): number {
    for (let i = 0; i < game.players.length; i++) {
      if (game.players[i].includes(playerName) || playerName.includes(game.players[i])) {
        return i + 1;
      }
    }
    return 1;
  }

  function serializeGambitNode(node: GameNode) {
    if (node.type === "terminal") {
      const outcomeNum = outcomeCount++;
      const payoffsStr = (node.payoffs || new Array(game.players.length).fill(0)).join(", ");
      lines.push(`t ${JSON.stringify(node.id)} ${outcomeNum} ${JSON.stringify(node.name)} { ${payoffsStr} }`);
      return;
    }

    if (node.type === "chance" && node.children && node.children.length > 0) {
      const actionsList = node.children.map((c, idx) => `${JSON.stringify(c.action)} ${idx + 1}`).join(" ");
      const probsList = node.children.map((c) => (c.probability ?? 1 / node.children!.length).toFixed(4)).join(" ");
      lines.push(`c ${JSON.stringify(node.id)} 1 ${JSON.stringify(node.name)} { ${actionsList} } 0`);
      lines.push(`{ ${probsList} }`);
      for (const child of node.children) {
        serializeGambitNode(child.targetNode);
      }
      return;
    }

    if (node.type === "decision" && node.children && node.children.length > 0) {
      const pNum = getPlayerIndex(node.player);
      const actionsList = node.children.map((c, idx) => `${JSON.stringify(c.action)} ${idx + 1}`).join(" ");
      lines.push(`p ${JSON.stringify(node.id)} ${pNum} 1 ${JSON.stringify(node.name)} { ${actionsList} } 0`);
      for (const child of node.children) {
        serializeGambitNode(child.targetNode);
      }
    }
  }

  serializeGambitNode(game.rootNode);
  return lines.join("\n");
}

export function generateSymPyScript(): string {
  return `# ==============================================================================
# SymPy 动态博弈与栈克尔伯格 (Stackelberg) 符号求解引擎
# 连续行动空间下利用微积分一阶条件 (FOC) 进行逆向反应函数推导
# 可直接复制到本地 Python (需已安装 sympy: pip install sympy) 运行
# ==============================================================================
import sympy as sp

# 1. 定义符号变量 (决策产量 q1, q2 > 0)
q1, q2 = sp.symbols('q1 q2', real=True, positive=True)
P = 120 - (q1 + q2)  # 市场反需求函数: P(Q) = a - b*(q1 + q2)
c = 20               # 边际成本: c

print("=" * 60)
print("  SymPy 连续型动态博弈求解器: Stackelberg Leader-Follower")
print("  市场需求: P = 120 - (q1 + q2), 边际成本 c = 20")
print("=" * 60)

# 2. 阶段二: 跟随者 (Follower, 玩家2) 在给定领头羊产量 q1 下最大化自身利润
pi2 = (P - c) * q2
print("\\n[阶段 2] 跟随者目标利润函数 Pi2(q1, q2):")
print("  Pi2 =", sp.simplify(pi2))

# 求解跟随者一阶反应条件 (FOC): d(Pi2)/dq2 = 0
foc_2 = sp.diff(pi2, q2)
q2_star = sp.solve(foc_2, q2)[0]
print("  跟随者最优反应曲线 q2*(q1) =", q2_star)

# 3. 阶段一: 领头羊 (Leader, 玩家1) 预见跟随者反应，逆向代入自身目标函数
pi1_sub = (120 - q1 - q2_star - c) * q1
print("\\n[阶段 1] 领头羊逆向归纳目标利润函数 Pi1(q1, q2*(q1)):")
print("  Pi1 =", sp.simplify(pi1_sub))

# 领头羊求解一阶极值条件 (FOC): d(Pi1)/dq1 = 0
foc_1 = sp.diff(pi1_sub, q1)
q1_spe = sp.solve(foc_1, q1)[0]
q2_spe = q2_star.subs(q1, q1_spe)

pi1_val = pi1_sub.subs(q1, q1_spe)
pi2_val = pi2.subs({q1: q1_spe, q2: q2_spe})
price_spe = P.subs({q1: q1_spe, q2: q2_spe})

print("\\n" + "=" * 60)
print("🎯 Stackelberg 子博弈精炼纳什均衡 (SPE) 符号求解结果:")
print(f"  领头羊最优产量 q1* = {q1_spe} (产量先发优势)")
print(f"  跟随者最优产量 q2* = {q2_spe}")
print(f"  市场出清价格 P*   = {price_spe}")
print(f"  领头羊均衡利润 Pi1* = {pi1_val}")
print(f"  跟随者均衡利润 Pi2* = {pi2_val}")
print("=" * 60)
`;
}

