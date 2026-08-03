import { GameDefinition, GameNode } from "../types/game";

/**
 * Generates 5-Pirate Game Tree dynamically
 */
export function createPiratesGame(numPirates: number = 5): GameDefinition {
  // Classic 5 Pirates: A, B, C, D, E dividing 100 gold coins
  // Root: Pirate A proposes
  const rootNode: GameNode = {
    id: "pirate_root",
    name: "海盗 A 方案提议",
    player: "海盗 A (船长)",
    type: "decision",
    description: "海盗 A 提议 (98, 0, 1, 0, 1) 的分金方案",
    children: [
      {
        id: "p_a_accept",
        action: "提议 [98, 0, 1, 0, 1] (投票通过)",
        targetNode: {
          id: "p_a_pass",
          name: "A 方案以 60% 票数通过",
          player: "Terminal",
          type: "terminal",
          payoffs: [98, 0, 1, 0, 1],
          description: "海盗 A 得 98，C 得 1，E 得 1。方案以 3/5 赞成票获得通过。",
        },
      },
      {
        id: "p_a_reject",
        action: "否决 A 并杀掉 A -> 轮到海盗 B 提议",
        targetNode: {
          id: "pirate_b_node",
          name: "海盗 B 方案提议",
          player: "海盗 B",
          type: "decision",
          description: "海盗 A 被扔入大海，剩下 4 人。海盗 B 提议 (99, 0, 1, 0)",
          children: [
            {
              id: "p_b_accept",
              action: "提议 [99, 0, 1, 0] (B, D 赞成 50% 通过)",
              targetNode: {
                id: "p_b_pass",
                name: "B 方案通过",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 99, 0, 1, 0],
                description: "海盗 A 死亡(0)，B 得 99，D 得 1。50% 赞成票通过。",
              },
            },
            {
              id: "p_b_reject",
              action: "否决 B 并杀掉 B -> 轮到海盗 C 提议",
              targetNode: {
                id: "pirate_c_node",
                name: "海盗 C 方案提议",
                player: "海盗 C",
                type: "decision",
                description: "海盗 B 被扔入大海，剩下 3 人。海盗 C 提议 (99, 0, 1)",
                children: [
                  {
                    id: "p_c_accept",
                    action: "提议 [99, 0, 1] (C, E 赞成 66% 通过)",
                    targetNode: {
                      id: "p_c_pass",
                      name: "C 方案通过",
                      player: "Terminal",
                      type: "terminal",
                      payoffs: [0, 0, 99, 0, 1],
                      description: "A,B 死亡(0)，C 得 99，E 得 1。",
                    },
                  },
                  {
                    id: "p_c_reject",
                    action: "否决 C 并杀掉 C -> 轮到海盗 D 提议",
                    targetNode: {
                      id: "pirate_d_node",
                      name: "海盗 D 方案提议",
                      player: "海盗 D",
                      type: "decision",
                      description: "剩下 2 人 (D, E)。D 提议 [100, 0]，D 本人赞成即占 50% 票数通过",
                      children: [
                        {
                          id: "p_d_accept",
                          action: "提议 [100, 0] (D 1票 50% 强制通过)",
                          targetNode: {
                            id: "p_d_pass",
                            name: "D 独吞 100 金币",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [0, 0, 0, 100, 0],
                            description: "D 获得全部 100 金币，E 获得 0。",
                          },
                        },
                        {
                          id: "p_d_reject",
                          action: "否决 D 并杀掉 D (非可信威胁)",
                          targetNode: {
                            id: "p_e_pass",
                            name: "海盗 E 独吞 100 金币",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [0, 0, 0, 0, 100],
                            description: "仅剩 E 一个人独吞。",
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "pirate_game",
    name: "海盗分金博弈 (Pirate Game)",
    subtitle: "多轮投票剥削与逆向极限理性推导",
    category: "classic",
    players: ["海盗 A", "海盗 B", "海盗 C", "海盗 D", "海盗 E"],
    description:
      "5名绝对理性的海盗分 100 枚金币。抽签决定提议顺序 A->B->C->D->E。方案需获得半数或以上赞成票（含提议者），否则提议者被扔进大海喂鲨鱼。利用逆向归纳法，A 如何以最低代价拉拢关键赞成票？",
    rootNode,
    theoryBackground: {
      concepts: [
        "逆向剥削 (Backward Exploitation)",
        "最小拉拢集 (Minimal Coalition)",
        "极限理性假设 (Strict Rationality)",
      ],
      speDescription:
        "逆向推导：如果只剩 D, E，D 提议 (100, 0)，D 本人一票占 50% 即通过，E 得 0。若剩 C, D, E，C 只需给 E 1 枚金币 (1 > 0)，即可买到 E 的赞成票 (99, 0, 1)。若剩 B, C, D, E，B 给 D 1 枚金币 (1 > 0)，买到 D 的赞成票 (99, 0, 1, 0)。最终 5 人时，A 给 C 和 E 各 1 枚金币即可获得 3 票通过，极具剥削性的均衡解为 A=98, B=0, C=1, D=0, E=1。",
      credibleThreatAnalysis:
        "后顺位海盗若威胁'无论如何都投反对票'属于不可信威胁，因为在前顺位提议失败后，后顺位海盗可能在下一轮面临收益降为 0 甚至死亡的严峻局面。",
    },
  };
}

/**
 * Entry Deterrence Game
 */
export function createEntryDeterrenceGame(): GameDefinition {
  const rootNode: GameNode = {
    id: "ed_root",
    name: "进入者选择",
    player: "潜在进入者",
    type: "decision",
    description: "潜在新企业评估是否进入由独占在位者统治的市场",
    children: [
      {
        id: "ed_stay_out",
        action: "不进入 (Stay Out)",
        targetNode: {
          id: "ed_out_term",
          name: "维持现状",
          player: "Terminal",
          type: "terminal",
          payoffs: [0, 10],
          description: "进入者收益 0，在位者独占利润 10。",
        },
      },
      {
        id: "ed_enter",
        action: "进入市场 (Enter)",
        targetNode: {
          id: "ed_incumbent_node",
          name: "在位者回应",
          player: "垄断在位者",
          type: "decision",
          description: "新企业已进入，在位者选择是否打价格战报复",
          children: [
            {
              id: "ed_fight",
              action: "价格战阻挠 (Fight)",
              targetNode: {
                id: "ed_fight_term",
                name: "双输僵局",
                player: "Terminal",
                type: "terminal",
                payoffs: [-2, -1],
                description: "在位者发动恶性价格战，双方均亏损 (进入者 -2, 在位者 -1)。",
              },
            },
            {
              id: "ed_acquiesce",
              action: "默许容忍 (Acquiesce)",
              targetNode: {
                id: "ed_acq_term",
                name: "双头垄断",
                player: "Terminal",
                type: "terminal",
                payoffs: [2, 5],
                description: "在位者分享市场，进入者获利 2，在位者获利 5。",
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "entry_deterrence",
    name: "市场进入阻挠博弈 (Entry Deterrence)",
    subtitle: "不可信威胁与动态不一致性诊断",
    category: "classic",
    players: ["潜在进入者", "垄断在位者"],
    description:
      "在位者在市场进入前口头威慑：'若你敢进入，我必将发动惨烈价格战与你同归于尽！' 潜在进入者通过逆向归纳法，分析价格战威慑是否具备后向可信度 (Credibility)。",
    rootNode,
    theoryBackground: {
      concepts: [
        "不可信威慑 (Non-credible Threat)",
        "子博弈精炼纳什均衡 (SPE)",
        "动态不一致性 (Dynamic Inconsistency)",
      ],
      speDescription:
        "在子博弈阶段（进入者已进入），在位者比较：选择'打价格战'得 -1，选择'默许'得 5。因为 5 > -1，理性在位者必定选择默许。逆向归纳到前一阶段，进入者预测到在位者必将默许（可得 2 > 0），因此果断选择进入。SPE 为 (进入, 默许)，均衡收益为 (2, 5)。",
      credibleThreatAnalysis:
        "在位者事前宣称的'价格战'是典型的不可信威胁。要使威慑生效，在位者必须建立沉没成本或承诺机制（如提前扩建过剩产能，使得价格战成为其占优策略）。",
    },
  };
}

/**
 * Centipede Game
 */
export function createCentipedeGame(rounds: number = 4): GameDefinition {
  const rootNode: GameNode = {
    id: "cent_r1",
    name: "第 1 轮: 玩家 1 决策",
    player: "玩家 1",
    type: "decision",
    description: "资金池为 (1, 0)。玩家 1 选择拿走金币还是传递放大资金池。",
    children: [
      {
        id: "c_r1_take",
        action: "拿走 (Take)",
        targetNode: {
          id: "c_r1_term",
          name: "第 1 轮终局",
          player: "Terminal",
          type: "terminal",
          payoffs: [1, 0],
          description: "博弈即刻终止。玩家 1 得 1，玩家 2 得 0。",
        },
      },
      {
        id: "c_r1_pass",
        action: "传递 (Pass)",
        targetNode: {
          id: "cent_r2",
          name: "第 2 轮: 玩家 2 决策",
          player: "玩家 2",
          type: "decision",
          description: "资金池放大。玩家 2 决策是否拿走 (0, 3) 或继续传递。",
          children: [
            {
              id: "c_r2_take",
              action: "拿走 (Take)",
              targetNode: {
                id: "c_r2_term",
                name: "第 2 轮终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 3],
                description: "玩家 1 得 0，玩家 2 得 3。",
              },
            },
            {
              id: "c_r2_pass",
              action: "传递 (Pass)",
              targetNode: {
                id: "cent_r3",
                name: "第 3 轮: 玩家 1 决策",
                player: "玩家 1",
                type: "decision",
                description: "资金池进一步扩大到 (2, 2)",
                children: [
                  {
                    id: "c_r3_take",
                    action: "拿走 (Take)",
                    targetNode: {
                      id: "c_r3_term",
                      name: "第 3 轮终局",
                      player: "Terminal",
                      type: "terminal",
                      payoffs: [2, 2],
                      description: "玩家 1 得 2，玩家 2 得 2。",
                    },
                  },
                  {
                    id: "c_r3_pass",
                    action: "传递 (Pass)",
                    targetNode: {
                      id: "cent_r4",
                      name: "第 4 轮 (终局轮): 玩家 2 决策",
                      player: "玩家 2",
                      type: "decision",
                      description: "最后一轮。玩家 2 比较拿走 (1, 4) 与合作 (3, 3)。",
                      children: [
                        {
                          id: "c_r4_take",
                          action: "背叛拿走 (Take)",
                          targetNode: {
                            id: "c_r4_term",
                            name: "第 4 轮背叛终局",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [1, 4],
                            description: "玩家 2 获得高额个人回报 4，玩家 1 得 1。",
                          },
                        },
                        {
                          id: "c_r4_pass",
                          action: "双赢合作 (Pass)",
                          targetNode: {
                            id: "c_r4_coop_term",
                            name: "全面合作终局",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [3, 3],
                            description: "双方达成最大化社会福利效益 (3, 3)。",
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "centipede_game",
    name: "蜈蚣博弈 (Centipede Game)",
    subtitle: "理论逆向归纳解与人类实验的“理性悖论”",
    category: "classic",
    players: ["玩家 1", "玩家 2"],
    description:
      "两位玩家轮流决定是拿走资金池还是传递给对方（每次传递资金池均按比例增长）。完全理性下的逆向归纳推论与人类心理博弈实验产生剧烈冲突。",
    rootNode,
    theoryBackground: {
      concepts: [
        "逆向推导悖论 (Paradox of Backward Induction)",
        "有限理性 (Bounded Rationality)",
        "互惠利他心理 (Reciprocity & Trust)",
      ],
      speDescription:
        "理论逆向推演：第 4 轮玩家 2 比较 Take(4) > Pass(3)，必选 Take。第 3 轮玩家 1 知道玩家 2 会在第 4 轮背叛(使自己得 1)，比较第 3 轮 Take(2) > 1，必选 Take。如此一层层逆推至第 1 轮，玩家 1 在首轮即选 Take，均衡收益为 (1, 0)！",
      credibleThreatAnalysis:
        "在实际人类实验中，超过 80% 的受试者在前几轮会选择合作 Pass，获得了远高于 SPE 的收益 (3, 3)。这揭示了严格完全信息理性假设在长期动态交互中的局限性。",
    },
  };
}

/**
 * Stackelberg Competition Model
 */
export function createStackelbergGame(): GameDefinition {
  const rootNode: GameNode = {
    id: "stack_root",
    name: "产量领头羊 (Leader) 决策",
    player: "领头羊企业 (Leader)",
    type: "decision",
    description: "领头羊率先宣布产量 q1 ∈ {30, 50, 60}",
    children: [
      {
        id: "s_q1_30",
        action: "保守产量 q1 = 30",
        targetNode: {
          id: "s_fol_30",
          name: "跟随者回应 (q1=30)",
          player: "跟随者企业 (Follower)",
          type: "decision",
          description: "跟随者观察到 q1=30，选择最佳反应 q2",
          children: [
            {
              id: "s_30_15",
              action: "回应 q2 = 15",
              targetNode: {
                id: "s_t_30_15",
                name: "终局 (30, 15)",
                player: "Terminal",
                type: "terminal",
                payoffs: [1650, 825],
              },
            },
            {
              id: "s_30_35",
              action: "最佳回应 q2 = 35",
              targetNode: {
                id: "s_t_30_35",
                name: "最佳反应终局 (30, 35)",
                player: "Terminal",
                type: "terminal",
                payoffs: [1050, 1225],
                description: "q2*(30) = (100-30)/2 = 35",
              },
            },
          ],
        },
      },
      {
        id: "s_q1_50",
        action: "Stackelberg 均衡产量 q1 = 50",
        targetNode: {
          id: "s_fol_50",
          name: "跟随者回应 (q1=50)",
          player: "跟随者企业 (Follower)",
          type: "decision",
          description: "跟随者观察到 q1=50，计算其最佳反应 q2*(50) = 25",
          children: [
            {
              id: "s_50_25",
              action: "最佳回应 q2 = 25",
              targetNode: {
                id: "s_t_50_25",
                name: "Stackelberg 均衡终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [1250, 625],
                description: "领头羊得 1250，跟随者得 625。先发优势最大化！",
              },
            },
            {
              id: "s_50_40",
              action: "报复性高产 q2 = 40",
              targetNode: {
                id: "s_t_50_40",
                name: "过剩坍塌终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [500, 400],
              },
            },
          ],
        },
      },
      {
        id: "s_q1_60",
        action: "过激扩张 q1 = 60",
        targetNode: {
          id: "s_fol_60",
          name: "跟随者回应 (q1=60)",
          player: "跟随者企业 (Follower)",
          type: "decision",
          description: "跟随者观察到 q1=60，计算其最佳反应 q2*(60) = 20",
          children: [
            {
              id: "s_60_20",
              action: "最佳回应 q2 = 20",
              targetNode: {
                id: "s_t_60_20",
                name: "过激终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [1200, 400],
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "stackelberg_model",
    name: "栈克尔伯格数量博弈 (Stackelberg Model)",
    subtitle: "先发优势与承诺机制的动态数量寡头博弈",
    category: "classic",
    players: ["领头羊企业 (Leader)", "跟随者企业 (Follower)"],
    description:
      "领头羊企业率先决定并公布产量 $q_1$，跟随者观察到 $q_1$ 后决定其产量 $q_2$。领头羊如何利用逆向归纳法预测跟随者的反应函数 $q_2^*(q_1)$ 并取得先发优势？",
    rootNode,
    theoryBackground: {
      concepts: [
        "先发优势 (First-mover Advantage)",
        "反应函数 (Reaction Function)",
        "不可撤销的行动承诺 (Irrevocable Commitment)",
      ],
      speDescription:
        "跟随者在第二阶段解出 $q_2^*(q_1) = (100 - q_1) / 2$。领头羊在第一阶段将此反应函数代入其利润函数 $\\Pi_1(q_1, q_2^*(q_1))$，逆向求解出最优产量 $q_1^* = 50$。此时跟随者响应 $q_2^* = 25$。SPE 收益向量为 (1250, 625)，领头羊收益远高于 Cournot 同步博弈 (1111, 1111)。",
      credibleThreatAnalysis:
        "领头羊之所以能取得更高的收益，是因为其产量决定具有'不可撤销的物理承诺'（如产能建造成本），使得跟随者只能接受事实并进行被动响应。",
    },
  };
}

/**
 * 讨价还价博弈 (Rubinstein / Ståhl Bargaining Game)
 */
export function createBargainingGame(): GameDefinition {
  const rootNode: GameNode = {
    id: "barg_r1_root",
    name: "第一轮：买方提出分割方案",
    player: "买方 (Proposer)",
    type: "decision",
    description: "买方针对 100 万总蛋糕提出分割方案。折现因子 δ = 0.8。",
    children: [
      {
        id: "barg_r1_offer_fair",
        action: "提出均衡方案 [60万, 40万]",
        targetNode: {
          id: "barg_r1_resp_fair",
          name: "卖方回应 [60万, 40万]",
          player: "卖方 (Responder)",
          type: "decision",
          description: "卖方评估是否接受第一轮 [60, 40] 方案（卖方得 40 万）",
          children: [
            {
              id: "b_r1_f_accept",
              action: "接受方案 (Accept)",
              targetNode: {
                id: "b_r1_f_term_accept",
                name: "第一轮达成协议",
                player: "Terminal",
                type: "terminal",
                payoffs: [60, 40],
                description: "第一轮成功达成协议，买方得 60 万，卖方得 40 万。",
              },
            },
            {
              id: "b_r1_f_reject",
              action: "拒绝并进入第二轮 (Reject)",
              targetNode: {
                id: "barg_r2_node",
                name: "第二轮：卖方反要价 (蛋糕缩减为 80万)",
                player: "卖方 (Responder)",
                type: "decision",
                description: "时间流逝，蛋糕受折现 factor δ=0.8 缩减至 80 万。卖方提出反方案。",
                children: [
                  {
                    id: "b_r2_counter",
                    action: "卖方反要价 [30万, 50万]",
                    targetNode: {
                      id: "barg_r2_buyer_node",
                      name: "买方回应反要价",
                      player: "买方 (Proposer)",
                      type: "decision",
                      description: "买方评估是否接受第二轮 [30, 50] 方案",
                      children: [
                        {
                          id: "b_r2_accept",
                          action: "接受反方案 (Accept)",
                          targetNode: {
                            id: "b_r2_term_accept",
                            name: "第二轮达成协议",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [30, 50],
                            description: "第二轮达成协议，受折现后买方得 30 万，卖方得 50 万。",
                          },
                        },
                        {
                          id: "b_r2_reject",
                          action: "拒绝导致破裂 (Breakdown)",
                          targetNode: {
                            id: "b_r2_term_break",
                            name: "谈判破裂双输",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [0, 0],
                            description: "谈判彻底破裂，双方收益均降为 0。",
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
      {
        id: "barg_r1_offer_greedy",
        action: "提出贪婪方案 [80万, 20万]",
        targetNode: {
          id: "barg_r1_resp_greedy",
          name: "卖方回应 [80万, 20万]",
          player: "卖方 (Responder)",
          type: "decision",
          description: "卖方比较第一轮得 20 万 vs 拒绝进入第二轮得 50 万",
          children: [
            {
              id: "b_r1_g_accept",
              action: "被迫接受 (Accept)",
              targetNode: {
                id: "b_r1_g_term_accept",
                name: "第一轮贪婪协议",
                player: "Terminal",
                type: "terminal",
                payoffs: [80, 20],
                description: "买方独占 80 万，卖方得 20 万。",
              },
            },
            {
              id: "b_r1_g_reject",
              action: "果断拒绝并反击 (Reject)",
              targetNode: {
                id: "barg_r2_node_g",
                name: "第二轮：卖方反要价 (蛋糕 80万)",
                player: "卖方 (Responder)",
                type: "decision",
                description: "进入第二轮，卖方反要价 [30万, 50万]",
                children: [
                  {
                    id: "b_r2_counter_g",
                    action: "卖方反要价 [30万, 50万]",
                    targetNode: {
                      id: "barg_r2_buyer_node_g",
                      name: "买方回应反要价",
                      player: "买方 (Proposer)",
                      type: "decision",
                      description: "买方评估第二轮方案",
                      children: [
                        {
                          id: "b_r2_accept_g",
                          action: "接受反方案 (Accept)",
                          targetNode: {
                            id: "b_r2_term_accept_g",
                            name: "第二轮达成协议",
                            player: "Terminal",
                            type: "terminal",
                            payoffs: [30, 50],
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "bargaining_game",
    name: "轮流讨价还价博弈 (Rubinstein Bargaining)",
    subtitle: "折现损耗与时间成本下的逆向报价博弈",
    category: "classic",
    players: ["买方 (Proposer)", "卖方 (Responder)"],
    description:
      "双方对 100 万利益进行轮流出价。若一方拒绝，谈判延迟至下一轮，收益将按折现因子 δ = 0.8 发生缩减。买方如何利用逆向归纳法预测卖方的底线，在第一轮即精准锁定均衡？",
    rootNode,
    theoryBackground: {
      concepts: [
        "时间折现损耗 (Discount Factor δ)",
        "轮流出价 (Alternating Offers)",
        "子博弈精炼纳什均衡 (SPE)",
      ],
      speDescription:
        "逆向归纳推导：第二轮总蛋糕因延迟缩减至 80 万，卖方提出 [30万, 50万]，买方由于比较 30 > 0 会接受该反要价。因此，卖方在第二轮可获得 50 万。回到第一轮，买方知道卖方拒接后在第二轮能拿到 50 万，因此在第一轮只需给卖方 50 万（或在此精简树中至少 40-50 万），即可买到卖方的即时赞成票！买方提出 [60万, 40万] 并在第一轮立即被接受，SPE 收益为 (60, 40)。",
      credibleThreatAnalysis:
        "卖方声称'若第一轮不给 80% 就不罢休'属于不可信威胁；随着时间流逝，蛋糕不断缩减会惩罚拖延者，耐心程度（折现因子 δ）决定了谈判筹码。",
    },
  };
}

/**
 * 信任博弈 (Trust Game)
 */
export function createTrustGame(): GameDefinition {
  const rootNode: GameNode = {
    id: "tg_root",
    name: "投资者 (Investor) 初始决策",
    player: "投资者 (Investor)",
    type: "decision",
    description: "投资者拥有初始资金 10 万元，选择保留还是信任投资",
    children: [
      {
        id: "tg_keep",
        action: "保留资金 / 不信任 (Keep)",
        targetNode: {
          id: "tg_keep_term",
          name: "零信任博弈终止",
          player: "Terminal",
          type: "terminal",
          payoffs: [10, 0],
          description: "投资者保留 10 万，受托者获得 0 万。社交资本未能释放。",
        },
      },
      {
        id: "tg_invest",
        action: "信任投资 10万元 (Invest)",
        targetNode: {
          id: "tg_trustee_node",
          name: "受托者 (Trustee) 回应",
          player: "受托者 (Trustee)",
          type: "decision",
          description: "资金经市场投资膨胀 3 倍变为 30 万元，由受托者支配划分",
          children: [
            {
              id: "tg_betray",
              action: "背叛独吞 30万元 (Defect/Keep All)",
              targetNode: {
                id: "tg_betray_term",
                name: "受托者背叛独吞",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 30],
                description: "受托者独吞全部 30 万，投资者血本无归 (0)。",
              },
            },
            {
              id: "tg_fair",
              action: "公平平分 (Return 15万)",
              targetNode: {
                id: "tg_fair_term",
                name: "公平互信合作",
                player: "Terminal",
                type: "terminal",
                payoffs: [15, 15],
                description: "双方各得 15 万，达成互利双赢！",
              },
            },
            {
              id: "tg_generous",
              action: "感恩回报 (Return 20万)",
              targetNode: {
                id: "tg_generous_term",
                name: "高额信任回报",
                player: "Terminal",
                type: "terminal",
                payoffs: [20, 10],
                description: "投资者获得 20 万丰厚回报，受托者留存 10 万。",
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "trust_game",
    name: "经典信任博弈 (Trust Game)",
    subtitle: "社会资本、道德风险与完全理性下的信任悖论",
    category: "classic",
    players: ["投资者 (Investor)", "受托者 (Trustee)"],
    description:
      "投资者决定是否将 10 万元交给受托者。若投资，资金在受托者手中翻倍至 30 万元；受托者再决定是否回馈投资者。完全理性逆向归纳与现实社会信任机制形成深刻对比。",
    rootNode,
    theoryBackground: {
      concepts: [
        "道德风险 (Moral Hazard)",
        "社会资本与信任 (Social Capital & Trust)",
        "冷酷均衡与制度约束",
      ],
      speDescription:
        "逆向归纳推导：第二阶段受托者面对 30 万资金，比较选择：独吞得 30 > 平分得 15 > 回报得 10。纯粹理性的受托者必定选择'独吞' (30)。第一阶段投资者预测到受托者必定独吞（自己将得 0），比较选择：不投资得 10 > 投资得 0，因此果断选择'不投资/保留'。SPE 均衡为 (不投资, 独吞)，收益向量为 (10, 0)。",
      credibleThreatAnalysis:
        "受托者事前口头承诺'我绝不独吞，一定平分'属于不可信承诺。现实中必须通过契约法律、重复博弈声誉机制或履约保证金将其转化为硬性约束。",
    },
  };
}

/**
 * 序贯囚徒困境 (Sequential Prisoner's Dilemma)
 */
export function createSequentialPrisonersDilemma(): GameDefinition {
  const rootNode: GameNode = {
    id: "spd_root",
    name: "先行者 (Player 1) 决策",
    player: "先行者 (Player 1)",
    type: "decision",
    description: "先行者首先选择合作 (Cooperate) 还是背叛 (Defect)",
    children: [
      {
        id: "spd_p1_coop",
        action: "先行选择合作 (Cooperate)",
        targetNode: {
          id: "spd_p2_node_coop",
          name: "后行者回应 (看到 P1 合作)",
          player: "后行者 (Player 2)",
          type: "decision",
          description: "后行者观察到 P1 选择了合作，决策其最优响应",
          children: [
            {
              id: "spd_c_c",
              action: "回应合作 (Cooperate)",
              targetNode: {
                id: "spd_term_cc",
                name: "双赢合作终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [3, 3],
                description: "双方达成合作，各得 3 分。",
              },
            },
            {
              id: "spd_c_d",
              action: "趁机背叛 (Defect)",
              targetNode: {
                id: "spd_term_cd",
                name: "P1 被搭便车剥削",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 5],
                description: "P2 占便宜得 5 分，P1 合作吃亏得 0 分。",
              },
            },
          ],
        },
      },
      {
        id: "spd_p1_defect",
        action: "先行选择背叛 (Defect)",
        targetNode: {
          id: "spd_p2_node_defect",
          name: "后行者回应 (看到 P1 背叛)",
          player: "后行者 (Player 2)",
          type: "decision",
          description: "后行者观察到 P1 选择了背叛，决策其最优响应",
          children: [
            {
              id: "spd_d_c",
              action: "单向委屈合作 (Cooperate)",
              targetNode: {
                id: "spd_term_dc",
                name: "P2 被剥削",
                player: "Terminal",
                type: "terminal",
                payoffs: [5, 0],
                description: "P1 得 5 分，P2 得 0 分。",
              },
            },
            {
              id: "spd_d_d",
              action: "报复背叛 (Defect)",
              targetNode: {
                id: "spd_term_dd",
                name: "双惩罚背叛终局",
                player: "Terminal",
                type: "terminal",
                payoffs: [1, 1],
                description: "双方均选择背叛，陷入低效均衡 (1, 1)。",
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "sequential_pd",
    name: "序贯囚徒困境 (Sequential Prisoner's Dilemma)",
    subtitle: "动态信息显性化下的占优背叛与逆向逻辑",
    category: "classic",
    players: ["先行者 (Player 1)", "后行者 (Player 2)"],
    description:
      "打破静态囚徒困境的同步假定，改为先行者先动、后行者观察后再行动。动态信息能否帮助双方走出低效背叛陷阱？逆向归纳法给出严密解答。",
    rootNode,
    theoryBackground: {
      concepts: [
        "信息动态化 (Sequential Move)",
        "占优策略 (Dominant Strategy)",
        "子博弈精炼纳什均衡 (SPE)",
      ],
      speDescription:
        "逆向归纳推导：若 P1 选择合作，P2 比较：合作得 3 < 背叛得 5，P2 选择背叛！若 P1 选择背叛，P2 比较：合作得 0 < 背叛得 1，P2 仍然选择背叛！归纳到 P1，P1 知道无论自己选什么 P2 都会背叛；比较选择：选合作得 0 < 选背叛得 1。因此 P1 选背叛。SPE 为 (背叛, (背叛, 背叛))，最终收益仍坍塌至 (1, 1)。",
      credibleThreatAnalysis:
        "后行者声称'只要你先合作，我就一定跟着合作'属于不可信承诺，因为事后其具有诱人的背叛偷懒动机 (5 > 3)。",
    },
  };
}

/**
 * 最后通牒博弈 (Ultimatum Game)
 */
export function createUltimatumGame(): GameDefinition {
  const rootNode: GameNode = {
    id: "ult_root",
    name: "提议者 (Proposer) 提出分配方案",
    player: "提议者 (Proposer)",
    type: "decision",
    description: "提议者针对 100 元总资金提出方案",
    children: [
      {
        id: "ult_fair",
        action: "提出均分方案 [50元, 50元]",
        targetNode: {
          id: "ult_resp_fair",
          name: "响应者回应 [50, 50]",
          player: "响应者 (Responder)",
          type: "decision",
          description: "响应者评估是否接受 50 元",
          children: [
            {
              id: "ult_f_accept",
              action: "接受方案 (Accept)",
              targetNode: {
                id: "ult_f_term_a",
                name: "均分达成",
                player: "Terminal",
                type: "terminal",
                payoffs: [50, 50],
                description: "双方各得 50 元。",
              },
            },
            {
              id: "ult_f_reject",
              action: "拒绝方案 (Reject)",
              targetNode: {
                id: "ult_f_term_r",
                name: "拒绝导致双输",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 0],
                description: "拒绝方案，双方收益均为 0。",
              },
            },
          ],
        },
      },
      {
        id: "ult_skewed",
        action: "提出偏向方案 [80元, 20元]",
        targetNode: {
          id: "ult_resp_skewed",
          name: "响应者回应 [80, 20]",
          player: "响应者 (Responder)",
          type: "decision",
          description: "响应者比较 20 元 vs 0 元",
          children: [
            {
              id: "ult_s_accept",
              action: "接受方案 (Accept)",
              targetNode: {
                id: "ult_s_term_a",
                name: "偏向协议达成",
                player: "Terminal",
                type: "terminal",
                payoffs: [80, 20],
                description: "提议者得 80 元，响应者得 20 元。",
              },
            },
            {
              id: "ult_s_reject",
              action: "愤怒拒绝 (Reject)",
              targetNode: {
                id: "ult_s_term_r",
                name: "拒绝惩罚双输",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 0],
                description: "响应者拒绝极度偏向方案，双方收益降为 0。",
              },
            },
          ],
        },
      },
      {
        id: "ult_extreme",
        action: "提出极端方案 [99元, 1元]",
        targetNode: {
          id: "ult_resp_extreme",
          name: "响应者回应 [99, 1]",
          player: "响应者 (Responder)",
          type: "decision",
          description: "完全理性下比较 1 元 > 0 元",
          children: [
            {
              id: "ult_e_accept",
              action: "理性接受 (Accept)",
              targetNode: {
                id: "ult_e_term_a",
                name: "极端协议达成",
                player: "Terminal",
                type: "terminal",
                payoffs: [99, 1],
                description: "提议者得 99 元，响应者得 1 元（纯粹 SPE 纳什均衡）。",
              },
            },
            {
              id: "ult_e_reject",
              action: "利他惩罚拒绝 (Reject)",
              targetNode: {
                id: "ult_e_term_r",
                name: "拒绝极度不公",
                player: "Terminal",
                type: "terminal",
                payoffs: [0, 0],
                description: "响应者选择同归于尽，双方收益降为 0。",
              },
            },
          ],
        },
      },
    ],
  };

  return {
    id: "ultimatum_game",
    name: "最后通牒博弈 (Ultimatum Game)",
    subtitle: "极端理性推导与社会公平心理的经典碰撞",
    category: "classic",
    players: ["提议者 (Proposer)", "响应者 (Responder)"],
    description:
      "提议者拥有一次性划分 100 元的权利。响应者若接受按方案分配；若拒绝双方均得 0 元。完全理性逆向归纳预测提议者将压榨至极致 [99, 1]，而行为实验展现了强烈的公平关切。",
    rootNode,
    theoryBackground: {
      concepts: [
        "子博弈精炼纳什均衡 (SPE)",
        "行为博弈与公平关切 (Fairness)",
        "利他惩罚 (Altruistic Punishment)",
      ],
      speDescription:
        "逆向归纳推导：在第二阶段，响应者面对任何大于 0 的提议（如 1 元），比较：接受得 1 > 拒绝得 0，必选择接受！提议者预测到响应者不会拒绝任何正收益，因此在第一阶段将提出极端方案 [99, 1]。子博弈精炼均衡 (SPE) 收益为 (99, 1)。",
      credibleThreatAnalysis:
        "响应者声称'给少于 30 元就拒绝'在纯理性的标准博弈论中属于不可信威胁；然而在现实心理实验中，人类普遍愿意付出成本进行'利他惩罚'，从而使威胁具备了行为可行性。",
    },
  };
}

export const CLASSIC_CASES: GameDefinition[] = [
  createEntryDeterrenceGame(),
  createPiratesGame(5),
  createCentipedeGame(4),
  createStackelbergGame(),
  createBargainingGame(),
  createTrustGame(),
  createSequentialPrisonersDilemma(),
  createUltimatumGame(),
];


