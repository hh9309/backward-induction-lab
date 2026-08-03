import React from "react";
import { BookOpen, GitCommit, CheckCircle2, ShieldAlert, ArrowDownUp, Sparkles, Layers } from "lucide-react";

export const TheoryModule: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Intro Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 md:p-8 shadow-2xs relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-8 pointer-events-none">
          <Layers className="w-64 h-64 text-teal-300" />
        </div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-300 px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider border border-teal-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>博弈论核心解析</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            完全信息动态博弈与逆向归纳法原理
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            在动态博弈中，参与者的行动存在**先后顺序**。后行动者可以观察到前行动者的选择，从而形成“行动-回应”的阶段博弈。静态纳什均衡往往包含不可信的空头威慑，而**逆向归纳法 (Backward Induction)** 从终局倒推，彻底剔除不可信威胁，求解**子博弈精炼纳什均衡 (SPE)**。
          </p>
        </div>
      </div>

      {/* Grid of 4 Core Theory Cards (切片结构) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Dynamic Game vs Static Game */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 hover:border-slate-300 transition-all shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              01
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">动态博弈 vs 静态博弈</h3>
              <p className="text-xs text-slate-500">博弈时序性与可观察性区别</p>
            </div>
          </div>
          <div className="text-xs text-slate-600 leading-relaxed space-y-2">
            <p>
              **静态博弈 (Static Game)**：所有参与者同时选择策略，无法事先观察他人行动（如囚徒困境、划拳）。通常用收益矩阵 (Payoff Matrix) 表达。
            </p>
            <p>
              **动态博弈 (Dynamic Game)**：参与者的行动有先后顺序，行动历史构成信息集合。通常用**博弈树 (Game Tree)** 表达，直观刻画因果推演与决策阶段。
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider text-emerald-700">
              博弈树三大构成要素:
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600">
              <li><strong className="text-slate-800">决策节点 (Decision Nodes)</strong>：对应特定时刻行动的决策者</li>
              <li><strong className="text-slate-800">行动分支 (Action Branches)</strong>：决策者在该节点可选择的行动选项</li>
              <li><strong className="text-slate-800">终局收益向量 (Payoff Vector)</strong>：博弈树叶子节点处的各玩家收益 $(u_1, u_2, \dots)$</li>
            </ul>
          </div>
        </div>

        {/* Card 2: Subgame Definition & SPE */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 hover:border-slate-300 transition-all shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
              02
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">子博弈精炼纳什均衡 (SPE)</h3>
              <p className="text-xs text-slate-500">Subgame Perfect Nash Equilibrium</p>
            </div>
          </div>
          <div className="text-xs text-slate-600 leading-relaxed space-y-2">
            <p>
              由莱因哈德·泽尔腾 (Reinhard Selten) 提出。子博弈精炼纳什均衡要求：策略组合不仅在整个原博弈中构成纳什均衡，而且在**原博弈的每一个子博弈 (Subgame)** 中均构成纳什均衡。
            </p>
          </div>
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-indigo-900 text-[11px]">
              数学定义公式:
            </div>
            <p className="font-mono text-slate-800 bg-white p-2 rounded border border-indigo-100 text-center">
              {"s^* = (s_1^*, s_2^*) \\in SPE \\iff \\forall G' \\subseteq G, \\; s^*|_{G'} \\in NE(G')"}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              即在任意子博弈 $G'$ 中，没有人有偏离当前策略的单方激励。
            </p>
          </div>
        </div>

        {/* Card 3: Non-Credible Threat & Dynamic Inconsistency */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 hover:border-slate-300 transition-all shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              03
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">不可信威胁与动态不一致性</h3>
              <p className="text-xs text-slate-500">Non-credible Threat & Dynamic Inconsistency</p>
            </div>
          </div>
          <div className="text-xs text-slate-600 leading-relaxed space-y-2">
            <p>
              **空头威胁/不可信威慑**：参与者事前声称“若你采取某行动，我必将采取报复惩罚”，但事后当对方真的采取该行动时，报复行为反而会损害决策者自身的利益，因而决策者不会真正执行报复。
            </p>
            <p>
              **动态不一致性**：事前的最优计划在事后由于时序推移和信息更新不再是最优选择。
            </p>
          </div>
          <div className="bg-amber-50/60 border border-amber-200/60 rounded-lg p-3 text-xs text-amber-900 space-y-1">
            <div className="font-semibold flex items-center space-x-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>经典案例：在位者的价格战威慑</span>
            </div>
            <p className="text-[11px] text-amber-800">
              在位者宣称“若进入者进入，我将打价格战与你同归于尽”。但当进入者真的进入后，价格战带来损失 -1，默许带来收益 5。理性在位者必定选择默许，因此“打价格战”属于**不可信威胁**。
            </p>
          </div>
        </div>

        {/* Card 4: Backward Induction Mechanism */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 hover:border-slate-300 transition-all shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              04
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">逆向归纳法 (Backward Induction) 算法流程</h3>
              <p className="text-xs text-slate-500">自底向上的剪枝与收益逆向传播</p>
            </div>
          </div>
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
              <span>定位有限博弈树中最末端的阶段（叶子节点前的终局决策节点）。</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
              <span>在该终局节点处，找出该决策者使其自身收益最大化的最优行动，剔除（剪枝）其余非最优分支。</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
              <span>将该最优行动带来的收益向量逆向替换（传播）至该节点，将该节点简化为替代叶子节点。</span>
            </div>
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">4</span>
              <span>重复上述步骤，沿树根方向逆向倒推，直至根节点，得出唯一的 SPE 路径。</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Slice Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center space-x-2">
          <ArrowDownUp className="w-4 h-4 text-emerald-600" />
          <span>博弈表达方式对比：静态收益矩阵 vs 动态博弈树</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="p-3">对比维度</th>
                <th className="p-3">静态收益矩阵 (Normal Form Matrix)</th>
                <th className="p-3">动态博弈树拓扑 (Extensive Form Tree)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="p-3 font-semibold text-slate-800">决策时序性</td>
                <td className="p-3">隐藏时序，假设参与者同时做出决策</td>
                <td className="p-3 text-emerald-700 font-medium">显式表达节点深度与先后决策顺序</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-800">纳什均衡筛选</td>
                <td className="p-3">可能包含依赖空头威慑的“不可信纳什均衡”</td>
                <td className="p-3 text-emerald-700 font-medium">通过逆向归纳法自动剪枝，精炼得出 SPE 均衡</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-800">适用模型场景</td>
                <td className="p-3">囚徒困境、划拳博弈、古诺双寡头模型</td>
                <td className="p-3 text-emerald-700 font-medium">市场进入阻挠、海盗分金、栈克尔伯格模型、象棋博弈</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
