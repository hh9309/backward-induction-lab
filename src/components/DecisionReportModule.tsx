import React, { useState } from "react";
import { GameDefinition } from "../types/game";
import { solveBackwardInduction } from "../utils/backwardInduction";
import { generatePythonScript } from "../data/codeTemplates";
import { GameTreeSvgDiagram } from "./GameTreeSvgDiagram";
import {
  FileText,
  Download,
  Printer,
  Copy,
  Check,
  Award,
  GitBranch,
  Sparkles,
  Layers,
  ShieldAlert,
  Lightbulb,
  Code2,
  Users,
  Compass,
} from "lucide-react";

interface DecisionReportModuleProps {
  game: GameDefinition;
}

export const DecisionReportModule: React.FC<DecisionReportModuleProps> = ({ game }) => {
  const result = solveBackwardInduction(game.rootNode, game.players);
  const [copied, setCopied] = useState(false);

  const timestamp = new Date().toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Count nodes for topology summary
  const totalSubgameSteps = result.steps.length;
  const prunedCount = result.prunedBranchIds.size;
  const spePathStr = result.spePath.map((p) => `${p.player}: 『${p.chosenAction}』`).join(" ➔ ");

  // Generate 6-Section Markdown report string
  const generateMarkdownReport = () => {
    return `# 动态博弈与逆向归纳法决策报告 (Decision Analysis Report)
**博弈案例**: ${game.name}
**生成时间**: ${timestamp}
**参与者列表**: ${game.players.join(", ")}
**分析引擎**: 动态博弈与逆向归纳法实验室 (Backward Induction Lab)

---

## 一、 博弈拓扑与参与者配置 (Game Topology & Player Specification)
- **博弈案例名称**：${game.name}
- **背景说明**：${game.description || "无"}
- **博弈类型**：完全信息有限动态博弈 (Finite Dynamic Game of Complete Information)
- **参与者序列**：${game.players.map((p, i) => `P${i + 1}: ${p}`).join(" vs ")}
- **子博弈决策节点数**：${totalSubgameSteps} 个非叶决策节点
- **被剪枝剔除分支数**：${prunedCount} 条不可信决策分支

---

## 二、 子博弈精炼纳什均衡 (SPE) 核心结论 (Subgame Perfect Equilibrium)
- **SPE 均衡策略路径 (Strategy Vector)**: 
  > **${spePathStr}**
- **最终均衡收益向量 (Equilibrium Payoffs)**: 
  > **[${result.spePayoffs.join(", ")}]**
- **结论概要**：在博弈参与者均为完全理性的假设下，通过自底向上的逆向归纳推导，参与者在每一个子博弈中均选择符合事后理性（Ex-post Rationality）的最优策略，最终锁定上述子博弈精炼纳什均衡。

---

## 三、 逆向归纳步骤剪枝全记录表 (Step-by-Step Backward Induction Table)
| 推导步骤 | 子博弈节点 | 决策者 | 最优决策 (SPE Branch) | 排除不可信分支 | 选项评估对比 | 逆向传递收益 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${result.steps
  .map(
    (s) =>
      `| 第 ${s.stepIndex} 步 | \`${s.subgameNodeName}\` | **${s.subgamePlayer}** | **${s.chosenActionLabel}** | ${
        s.evaluations
          .filter((e) => !e.isChosen)
          .map((e) => `~~${e.actionLabel}~~`)
          .join(", ") || "无"
      } | ${s.evaluations.map((e) => `${e.actionLabel}:[${e.payoffVector.join(",")}]`).join(" vs ")} | **[${s.propagatedPayoffs.join(", ")}]** |`
  )
  .join("\n")}

---

## 四、 不可信威慑与动态不一致性诊断 (Non-credible Threat Diagnosis)
- **不可信威胁剪枝总数**：已成功剪枝剔除 **${prunedCount}** 条不具备后向理性（Ex-post Rationality）的分支。
- **动态不一致性分析**：在动态博弈中，参与者可能在初始阶段宣称“若对方选择某种行动，则自己将采取强硬惩罚”。然而，逆向归纳法表明：一旦博弈推演至该子博弈节点，执行强硬惩罚将导致自身利益严重受损（事后不可信）。
- **理论评估**：${game.theoryBackground?.credibleThreatAnalysis || "逆向归纳求解成功排除了非精炼的纳什均衡，确保所有在非平衡路径上的威胁与承诺均符合后向理性。"}

---

## 五、 战略承诺与机制设计建议 (Commitment Mechanism & Strategic Advisory)
1. **先发优势与战略地位**：在动态博弈中，先行者可通过率先采取不可逆行动占据先行优势（First-mover Advantage）。
2. **构建硬性承诺机制 (Commitment Mechanisms)**：
   - **沉没成本投资 (Sunk Cost Investment)**：通过事先进行专用资产投资或技术锁定，改变博弈在特定子博弈节点的支付矩阵。
   - **违约金与契约锁定 (Contractual Penalty)**：与第三方签署附带违约条款的契约，使“放弃惩罚”的边际成本高于“实施惩罚”，从而使不可信威胁转化为可信威慑。
   - **破釜沉舟策略 (Burning Bridges)**：切断自身后路选项，迫使对方在其决策阶段只能选择让步。
3. **改变博弈支付矩阵**：积极重塑外在收益结构，从根本上改变子博弈中的理性决策导向。

---

## 六、 算法代码重现与可执行程序 (Executable Python Script)
\`\`\`python
${generatePythonScript(game)}
\`\`\`

---
*报告由 动态博弈与逆向归纳法实验室 (Backward Induction Lab) 自动生成*
`;
  };

  const handleDownloadMarkdown = () => {
    const mdContent = generateMarkdownReport();
    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${game.name}_决策报告_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleCopyReport = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:p-0 print:m-0">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-teal-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">决策报告与多格式导出 (6维深度报告)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            自动汇总博弈拓扑、SPE 均衡路径、步骤剪枝表、不可信威胁诊断、承诺机制建议与 Python 算法代码。
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyReport}
            className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-2xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? "已复制全文" : "复制报告"}</span>
          </button>
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>导出 Markdown (.md)</span>
          </button>
          <button
            onClick={handlePrintPDF}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>打印 / 导出 PDF</span>
          </button>
        </div>
      </div>

      {/* Report Preview Document Surface */}
      <div className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 space-y-10 shadow-xs print:border-none print:shadow-none print:p-0">
        {/* Document Banner */}
        <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-sm border border-teal-200 uppercase tracking-wider">
              六维精炼决策分析报告 · 官方认证文档
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{game.name} · 博弈树逆向归纳推导报告</h1>
            <p className="text-xs text-slate-500 max-w-2xl">{game.description}</p>
          </div>
          <div className="text-left md:text-right text-xs text-slate-400 space-y-0.5 shrink-0 font-mono">
            <div>生成时间: {timestamp}</div>
            <div>分析引擎: Backward Induction Engine v3.6</div>
          </div>
        </div>

        {/* SECTION 1: Game Topology & Player Specification */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Layers className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              一、 博弈拓扑与参与者配置 (Game Topology & Players)
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-400 font-mono uppercase block">博弈类型</span>
              <span className="font-bold text-slate-800 block">完全信息有限动态博弈</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-400 font-mono uppercase block">参与者序列</span>
              <span className="font-bold text-slate-800 block">{game.players.join(" vs ")}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-400 font-mono uppercase block">子博弈决策节点数</span>
              <span className="font-bold text-slate-800 block">{totalSubgameSteps} 个非叶节点</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-400 font-mono uppercase block">剪枝剔除分支</span>
              <span className="font-bold text-teal-700 block">{prunedCount} 条非可信路径</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: SPE Conclusions */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Award className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              二、 子博弈精炼纳什均衡 (SPE) 核心结论
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-5 space-y-2">
              <span className="text-[10px] text-teal-800 font-bold uppercase tracking-wider block">
                SPE 均衡策略组合 (Strategy Vector)
              </span>
              <div className="text-base font-bold text-slate-950 font-mono">
                {spePathStr}
              </div>
              <p className="text-[11px] text-slate-600 pt-1 border-t border-teal-200/50">
                各参与者在每一个可能到达的子博弈中均选择符合个体后向精炼理性的行动选项。
              </p>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-5 space-y-2 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                SPE 最终均衡收益向量 (Payoff Vector)
              </span>
              <div className="text-2xl font-mono font-bold text-teal-400">
                [{result.spePayoffs.join(", ")}]
              </div>
              <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                参与者对应得益按博弈树顺序排列为: ({game.players.join(", ")})。
              </p>
            </div>
          </div>

          {/* SVG Game Tree Analysis Diagram */}
          <GameTreeSvgDiagram game={game} result={result} />
        </div>

        {/* SECTION 3: Step-by-step Induction Table */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <GitBranch className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              三、 逆向归纳步骤剪枝全记录表 (Step-by-Step Induction)
            </h2>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-2xs">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <th className="p-3.5">推导步骤</th>
                  <th className="p-3.5">子博弈节点</th>
                  <th className="p-3.5">决策者</th>
                  <th className="p-3.5">最优决策 (SPE Branch)</th>
                  <th className="p-3.5">被剪枝剔除选项</th>
                  <th className="p-3.5">传递收益向量</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {result.steps.map((s) => (
                  <tr key={s.stepIndex} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900">第 {s.stepIndex} 步</td>
                    <td className="p-3.5 font-mono text-slate-700">{s.subgameNodeName}</td>
                    <td className="p-3.5 text-teal-800 font-bold">{s.subgamePlayer}</td>
                    <td className="p-3.5 text-teal-900 font-bold bg-teal-50/60 rounded">{s.chosenActionLabel}</td>
                    <td className="p-3.5 text-slate-400 line-through">
                      {s.evaluations
                        .filter((e) => !e.isChosen)
                        .map((e) => e.actionLabel)
                        .join(", ") || "无"}
                    </td>
                    <td className="p-3.5 font-mono font-bold text-slate-900">[{s.propagatedPayoffs.join(", ")}]</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 4: Non-credible Threat Diagnosis */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <ShieldAlert className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              四、 不可信威慑与动态不一致性诊断 (Non-credible Threat)
            </h2>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 text-xs leading-relaxed text-slate-700">
            <div className="flex items-center space-x-2 text-rose-700 font-bold">
              <span className="bg-rose-100 border border-rose-200 px-2 py-0.5 rounded text-[10px]">诊断评级</span>
              <span>逆向归纳成功判定并剔除了 {prunedCount} 个空头威慑 (Non-credible Threat) 分支</span>
            </div>
            <p>
              在动态博弈中，部分参与者可能企图通过宣称“若对方采取某种行动，自己将采取严厉惩罚”来形成威慑。然而，一旦对方不顾威胁选择行动，博弈推进至该子博弈节点时，执行惩罚会导致自身收益极大受损。
            </p>
            <p className="bg-white p-3 rounded-lg border border-slate-200 text-slate-600">
              <strong>后向理性判定 (Ex-post Rationality):</strong> 博弈论要求决策者不仅在事前（Ex-ante）口头宣称，更要求在到达每一个具体子博弈节点后（Ex-post），其行动必须确实符合个体利益最大化。逆向归纳法成功去除了缺乏后向理性支持的非精炼纳什均衡。
            </p>
          </div>
        </div>

        {/* SECTION 5: Commitment Mechanisms & Strategic Advisory */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Lightbulb className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              五、 战略承诺与机制设计建议 (Commitment Advisory)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white">
              <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                <Compass className="w-4 h-4 text-teal-600" />
                <span>1. 先发优势与序列定位</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                先行者可通过率先采取不可逆的既成事实（Fait Accompli）行动，迫使后行者进入其预设的子博弈路径。
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white">
              <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>2. 构建硬性承诺机制</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                利用沉没成本投资、违约惩罚金或破釜沉舟策略，改变特定节点下的边际成本，使原先不可信的惩罚转化为后向理性。
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-white">
              <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-teal-600" />
                <span>3. 支付矩阵重塑</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                通过技术研发或跨界联合降低惩罚阶段自身的边际代价，从根本上重塑对手对己方反应函数的理性预期。
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 6: Algorithmic Code Reproducibility */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Code2 className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              六、 算法代码重现与可执行程序 (Executable Code Spec)
            </h2>
          </div>

          <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 space-y-3 font-mono text-xs">
            <div className="text-slate-400 text-[11px] flex items-center justify-between border-b border-slate-800 pb-2">
              <span>Python 递归逆向归纳求解脚本 (.py)</span>
              <span>Backward Induction Engine</span>
            </div>
            <pre className="text-teal-300 overflow-x-auto leading-relaxed">
              {generatePythonScript(game)}
            </pre>
          </div>
        </div>

        {/* Footer Stamp */}
        <div className="border-t border-slate-100 pt-6 text-center text-xs text-slate-400 font-mono">
          动态博弈与逆向归纳法实验室 (Backward Induction Lab) · 6维系统化决策推导文档
        </div>
      </div>
    </div>
  );
};

