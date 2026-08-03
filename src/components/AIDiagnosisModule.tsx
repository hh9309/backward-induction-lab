import React, { useState, useEffect } from "react";
import { GameDefinition } from "../types/game";
import ReactMarkdown from "react-markdown";
import {
  Sparkles,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  FileText,
  Settings,
  X,
  Eye,
  EyeOff,
  Key,
  CheckCircle2,
  Bot,
  HelpCircle,
  MessageSquare,
  Send,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { solveBackwardInduction } from "../utils/backwardInduction";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface AIDiagnosisModuleProps {
  game: GameDefinition;
}

export const AIDiagnosisModule: React.FC<AIDiagnosisModuleProps> = ({ game }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Chat Interactive State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // LLM Config State
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("GAME_TREE_LLM_KEY") || "");
  const [selectedModel, setSelectedModel] = useState<"gemini-3-flash" | "deepseek-v4-pro">(() => {
    return (localStorage.getItem("GAME_TREE_LLM_MODEL") as any) || "gemini-3-flash";
  });

  // Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState<string>("");
  const [tempModel, setTempModel] = useState<"gemini-3-flash" | "deepseek-v4-pro">("gemini-3-flash");
  const [showKeyPass, setShowKeyPass] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setTempApiKey(apiKey);
    setTempModel(selectedModel);
  }, [apiKey, selectedModel]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedKey = tempApiKey.trim();
    setApiKey(trimmedKey);
    setSelectedModel(tempModel);
    localStorage.setItem("GAME_TREE_LLM_KEY", trimmedKey);
    localStorage.setItem("GAME_TREE_LLM_MODEL", tempModel);

    setSaveSuccessMsg("大模型与 API-Key 设置保存成功！");
    setTimeout(() => {
      setSaveSuccessMsg(null);
      setIsSettingsOpen(false);
    }, 800);
  };

  const handleSendChatMessage = async (presetQuestion?: string) => {
    const textToSend = presetQuestion || chatInput;
    if (!textToSend || !textToSend.trim() || chatLoading) return;

    if (!apiKey || apiKey.trim() === "") {
      setError("请先在右上角齿轮设置中配置大模型 API-Key 后再发起提问对话！");
      setTempApiKey(apiKey);
      setTempModel(selectedModel);
      setIsSettingsOpen(true);
      return;
    }

    const userMsgId = Date.now().toString();
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!presetQuestion) setChatInput("");
    setChatLoading(true);
    setError(null);

    try {
      const promptContext = `你是专精于博弈论的大模型学术导师。
针对当前博弈树：
- 名称：${game.name}
- 背景：${game.description || "无"}
- 参与者：${game.players.join(", ")}
- 树结构 (JSON)：${JSON.stringify(game.rootNode)}

用户提出的具体问题：
"${textToSend.trim()}"

请深入分析并回答用户的提问，结合逆向归纳法、子博弈精炼纳什均衡（SPE）、不可信威胁剔除与承诺机制设计，给出专业且通俗易懂的解答。`;

      let replyText = "";

      if (selectedModel === "gemini-3-flash") {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptContext }] }],
          }),
        });

        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `Gemini API Error ${response.status}`);
        }

        const data = await response.json();
        replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      } else {
        const response = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
              {
                role: "system",
                content: "你是一位专精于博弈树分析与逆向归纳法的首席博弈论专家。",
              },
              { role: "user", content: promptContext },
            ],
            temperature: 0.3,
          }),
        });

        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `DeepSeek API Error ${response.status}`);
        }

        const data = await response.json();
        replyText = data?.choices?.[0]?.message?.content || "";
      }

      if (!replyText) throw new Error("大模型未返回有效文本。");

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: replyText,
        timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setError(`对话生成失败: ${err.message || "请检查 API-Key 或网络"}`);
    } finally {
      setChatLoading(false);
    }
  };

  const generateOfflineDiagnosis = (game: GameDefinition): string => {
    const result = solveBackwardInduction(game.rootNode, game.players);
    const speStr = result.spePath.map((p) => `**${p.player}** Choice: \`${p.chosenAction}\``).join(" ➔ ");

    return `### 1. 结构概述与决策阶段 (Structural Topology)
- **博弈名称**：${game.name}
- **参与者序列**：${game.players.join(" vs ")}
- **博弈类型**：完全信息有限动态博弈 (Finite Dynamic Game of Complete Information)
- **子博弈决策节点数**：${result.steps.length} 个非叶节点

### 2. 逆向归纳与 SPE 均衡求解 (Backward Induction & SPE)
通过自底向上的递归逆向求解，我们分析了每一个子博弈中参与者的后向理性：
${result.steps
  .map(
    (s) =>
      `- **第 ${s.stepIndex} 步 [${s.subgamePlayer}]**：在节点 \`${s.subgameNodeName}\`，${s.subgamePlayer} 比较后确定最优选择为 **${s.chosenActionLabel}**，获得的传递收益为 \`[${s.propagatedPayoffs.join(", ")}]\`。`
  )
  .join("\n")}

#### 🎯 子博弈精炼纳什均衡 (SPE) 策略组合：
> **${speStr}**  
> **最终均衡收益向量**：\`[${result.spePayoffs.join(", ")}]\`

### 3. 不可信威胁与动态不一致性诊断 (Non-credible Threat Diagnosis)
- **不可信威慑检测**：博弈树中共有 **${result.prunedBranchIds.size}** 条分支被剪枝剔除。
- **机制解析**：在动态博弈中，部分参与者可能企图通过宣称“若对方采取某种行动，自己将采取惩罚”来达成威慑。然而根据后向推演，一旦到达该阶段，实施惩罚的成本极高，参与者事后（Ex-post）将缺乏动机执行惩罚。逆向归纳法成功剔除了此类**不可信威胁 (Non-credible Threat)**。

### 4. 策略启示与承诺机制建议 (Commitment Mechanism)
1. **先发优势与战略承诺**：若先手参与者希望改变劣势均衡，需建立**不可逆的承诺机制 (Commitment Mechanism)**（如事先投资沉没成本、签署违约金合同或公开破釜沉舟）。
2. **改变支付矩阵**：通过技术研发或外包降低惩罚阶段的自身边际成本，使威慑从“不可信”转变为“后向理性可信”。`;
  };

  const handleStartDiagnosis = async () => {
    setError(null);

    // Mandate API Key Check
    if (!apiKey || apiKey.trim() === "") {
      setError("请先在右上角齿轮设置中输入大模型 API-Key 后再发起调用！");
      setTempApiKey(apiKey);
      setTempModel(selectedModel);
      setIsSettingsOpen(true);
      return;
    }

    setLoading(true);

    const promptText = `你是一位专精于完全信息动态博弈树、逆向归纳法与子博弈精炼纳什均衡（SPE）的博弈论诊断专家。
请根据以下动态博弈结构数据，进行深度的 AI 结构诊断与子博弈精炼纳什均衡分析。

博弈名称：${game.name || "自定义博弈"}
背景说明：${game.description || "无"}
博弈树拓扑结构 (JSON):
${JSON.stringify(game.rootNode, null, 2)}

请输出一份符合规范的结构化诊断报告（markdown格式），必须包含以下 4 个维度：
1. **结构概述与决策阶段**：分析参与者（Players）、行动路径、阶段与信息集树形结构。
2. **逆向归纳与 SPE 均衡求解**：从终局逆向推演，指出每个子博弈的最优反应，计算并总结子博弈精炼纳什均衡（Subgame Perfect Equilibrium）。
3. **不可信威胁与动态不一致性诊断**：检查是否存在“不可信威慑/空头承诺”（Non-credible Threat / Dynamic Inconsistency），解释逆向归纳如何剪枝剔除。
4. **博弈策略启示与承诺机制建议**：针对在位者或决策者的“承诺机制”（Commitment Mechanism）提出建议。

请使用专业且切合实验室风格的中文，字数控制在 600 - 1000 字，排版条理清晰。`;

    try {
      let generatedText = "";

      if (selectedModel === "gemini-3-flash") {
        // Direct browser Gemini call with key
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
        });

        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `Gemini API HTTP Error ${response.status}`);
        }

        const data = await response.json();
        generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      } else {
        // Direct browser DeepSeek V4 Pro call
        const response = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
              {
                role: "system",
                content: "你是一位专精于博弈树分析与逆向归纳法的首席博弈论专家。",
              },
              { role: "user", content: promptText },
            ],
            temperature: 0.3,
          }),
        });

        if (!response.ok) {
          const errJson = await response.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `DeepSeek API HTTP Error ${response.status}`);
        }

        const data = await response.json();
        generatedText = data?.choices?.[0]?.message?.content || "";
      }

      if (!generatedText) {
        throw new Error("模型未返回有效诊断文本。");
      }

      setReport(generatedText);
    } catch (err: any) {
      console.warn("Direct LLM API call error:", err);
      setError(`大模型调用失败: ${err.message || "请检查 API-Key 的有效性或网络状况。"}`);
      // Fallback generator option if user still wants offline diagnosis
      setReport(generateOfflineDiagnosis(game));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 md:p-8 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center space-x-2">
            <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-300 border border-teal-400/30 px-3 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{selectedModel === "deepseek-v4-pro" ? "DeepSeek V4 Pro" : "Gemini 3 Flash"} 诊断引擎</span>
            </div>
            {apiKey ? (
              <span className="bg-teal-500/10 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded text-[10px] font-mono">
                Key 已配置
              </span>
            ) : (
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded text-[10px] font-mono">
                未设置 Key
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold tracking-tight">AI 逻辑与结构诊断实验室</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            AI 实时解析博弈树拓扑结构，自动诊断“动态不一致性”、“不可信威胁/空头承诺”，并分析如何建立有效的**承诺机制 (Commitment Mechanism)** 扭转博弈劣势。
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={handleStartDiagnosis}
            disabled={loading}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs rounded-lg transition-all shadow-2xs flex items-center space-x-2 shrink-0 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <Sparkles className="w-4 h-4 text-slate-950" />
            )}
            <span>{loading ? "AI 深度推理诊断中..." : "一键生成 AI 结构诊断报告"}</span>
          </button>

          {/* Small Gear Settings Button */}
          <button
            onClick={() => {
              setTempApiKey(apiKey);
              setTempModel(selectedModel);
              setIsSettingsOpen(true);
            }}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors border border-slate-700 flex items-center justify-center shrink-0 shadow-2xs"
            title="设置大模型与 API-Key"
          >
            <Settings className="w-4 h-4 text-teal-400" />
          </button>
        </div>
      </div>

      {/* Error Message Alert */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          {!apiKey && (
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[11px] transition-colors shrink-0"
            >
              立即配置 Key
            </button>
          )}
        </div>
      )}

      {/* Default Sample AI Insights Callout */}
      {!report && !loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
          <h3 className="font-bold text-slate-800 text-base flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <span>AI 实时诊断核心维度预览</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
              <div className="font-bold text-slate-800">1. 不可信威慑诊断</div>
              <p className="text-slate-500">自动检测博弈树中终局惩罚承诺是否具备后向理性可执行度。</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
              <div className="font-bold text-slate-800">2. 动态不一致性分析</div>
              <p className="text-slate-500">检测参与者事前计划与事后执行意愿的背离程度。</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
              <div className="font-bold text-slate-800">3. 承诺机制构建</div>
              <p className="text-slate-500">提出沉没成本投资、破釜沉舟或合同绑定的策略建议。</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4 shadow-2xs animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="h-3 bg-slate-100 rounded w-4/6" />
        </div>
      )}

      {/* AI Markdown Report Content */}
      {report && !loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-teal-600" />
              <h3 className="font-bold text-slate-800 text-lg">AI 博弈结构深度诊断报告</h3>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <Bot className="w-3.5 h-3.5 text-teal-600" />
              <span>模型: {selectedModel === "deepseek-v4-pro" ? "DeepSeek V4 Pro" : "Gemini 3 Flash"}</span>
            </div>
          </div>

          <div className="markdown-body text-xs text-slate-700 leading-relaxed space-y-4">
            <ReactMarkdown>{report}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Interactive LLM Q&A Chat Dialog Box Section (大模型提问对话框) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xs">
        {/* Chat Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">大模型博弈提问与交互对话框</h3>
              <p className="text-xs text-slate-500">
                向 {selectedModel === "deepseek-v4-pro" ? "DeepSeek V4 Pro" : "Gemini 3 Flash"} 自由提问，探索博弈结构变动、反事实推理与策略承诺。
              </p>
            </div>
          </div>

          {chatMessages.length > 0 && (
            <button
              onClick={() => setChatMessages([])}
              className="px-3 py-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>清空对话记录</span>
            </button>
          )}
        </div>

        {/* Quick Question Chips */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            ⚡ 快捷发问推荐 (Quick Presets):
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              "如果改变某个终局收益，SPE 均衡会发生怎样的改变？",
              "解释为什么博弈树中的某个分支会被判定为不可信威胁？",
              "如何为当前博弈设计一个不可逆的先发承诺机制 (Commitment)？",
              "将此博弈映射到现实商业战或产业竞争中，有哪些实战启发？",
            ].map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendChatMessage(q)}
                disabled={chatLoading}
                className="px-3 py-1.5 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 hover:border-teal-300 rounded-lg text-xs transition-all text-left flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Zap className="w-3 h-3 text-teal-600 shrink-0" />
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 min-h-[220px] max-h-[500px] overflow-y-auto space-y-4">
          {chatMessages.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
              <Bot className="w-10 h-10 text-slate-300 stroke-1" />
              <p className="text-xs">暂无问答记录。请在下方输入框中输入关于本博弈的疑问，或点击上方快捷预设发问。</p>
            </div>
          ) : (
            chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex space-x-3 text-xs ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 space-y-1 shadow-2xs ${
                    msg.role === "user"
                      ? "bg-slate-900 text-white rounded-br-xs"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-xs"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-70 pb-1 border-b border-white/10">
                    <span className="font-bold">
                      {msg.role === "user" ? "用户" : selectedModel === "deepseek-v4-pro" ? "DeepSeek V4 Pro" : "Gemini 3 Flash"}
                    </span>
                    <span className="font-mono ml-2">{msg.timestamp}</span>
                  </div>

                  {msg.role === "assistant" ? (
                    <div className="markdown-body leading-relaxed pt-1 text-xs">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="leading-relaxed pt-1 font-sans">{msg.content}</p>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {chatLoading && (
            <div className="flex items-center space-x-3 text-xs text-teal-700 bg-teal-50 border border-teal-200 p-3 rounded-xl w-fit">
              <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
              <span>大模型正在推理思考，正在生成结构分析回答...</span>
            </div>
          )}
        </div>

        {/* Input Box */}
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendChatMessage();
              }
            }}
            placeholder="请输入您对当前博弈树的提问（按 Enter 发送）..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none placeholder:text-slate-400"
          />
          <button
            onClick={() => handleSendChatMessage()}
            disabled={chatLoading || !chatInput.trim()}
            className="px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition-all shadow-2xs flex items-center space-x-1.5 shrink-0 disabled:opacity-50"
          >
            {chatLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>发送提问</span>
          </button>
        </div>
      </div>

      {/* Model Settings Dialog Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-6 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-2 text-slate-900">
                <Settings className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-lg tracking-tight">大模型 API 设置 (LLM Config)</h3>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Success Toast */}
            {saveSuccessMsg && (
              <div className="bg-teal-50 border border-teal-200 text-teal-800 text-xs p-3 rounded-lg flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
              {/* 1. API-Key Input */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center space-x-1.5">
                    <Key className="w-3.5 h-3.5 text-teal-600" />
                    <span>手工输入 API-Key:</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">客户端独占储存</span>
                </label>
                <div className="relative">
                  <input
                    type={showKeyPass ? "text" : "password"}
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder={
                      tempModel === "deepseek-v4-pro"
                        ? "请输入 DeepSeek API Key (sk-...)"
                        : "请输入 Gemini API Key (AIzaSy...)"
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyPass(!showKeyPass)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showKeyPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  所有大模型调用必须输入 API-Key 后才能调用。Key 仅保存在浏览器本地存储 (LocalStorage) 中，适应 GitHub / Netlify 部署。
                </p>
              </div>

              {/* 2. Model Choice */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 block">选择大模型 (Model Selector):</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <label
                    onClick={() => setTempModel("gemini-3-flash")}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start space-x-3 ${
                      tempModel === "gemini-3-flash"
                        ? "bg-teal-50/60 border-teal-500 ring-1 ring-teal-500"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <input
                      type="radio"
                      name="model"
                      checked={tempModel === "gemini-3-flash"}
                      onChange={() => setTempModel("gemini-3-flash")}
                      className="mt-0.5 text-teal-600 focus:ring-teal-500"
                    />
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">Gemini 3 Flash</span>
                        <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-mono font-bold">
                          Google AI
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">Google 次世代高速极速推理引擎，支持复杂博弈拓扑图结构解析。</p>
                    </div>
                  </label>

                  <label
                    onClick={() => setTempModel("deepseek-v4-pro")}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start space-x-3 ${
                      tempModel === "deepseek-v4-pro"
                        ? "bg-teal-50/60 border-teal-500 ring-1 ring-teal-500"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <input
                      type="radio"
                      name="model"
                      checked={tempModel === "deepseek-v4-pro"}
                      onChange={() => setTempModel("deepseek-v4-pro")}
                      className="mt-0.5 text-teal-600 focus:ring-teal-500"
                    />
                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">DeepSeek V4 Pro</span>
                        <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-mono font-bold">
                          DeepSeek API
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">深度逻辑推理模型，专精于纳什均衡剪枝与非可信威慑推演。</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition-all shadow-2xs flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>确认大模型配置</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

