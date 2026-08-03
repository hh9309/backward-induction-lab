import React, { useState } from "react";
import { GameNode, GameBranch, NodeType } from "../types/game";
import { X, Plus, Trash2, Check, Sparkles } from "lucide-react";

interface NodeEditorModalProps {
  node: GameNode | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveNode: (updatedNode: GameNode) => void;
  onDeleteNode?: (nodeId: string) => void;
  playersList: string[];
}

export const NodeEditorModal: React.FC<NodeEditorModalProps> = ({
  node,
  isOpen,
  onClose,
  onSaveNode,
  onDeleteNode,
  playersList,
}) => {
  if (!isOpen || !node) return null;

  const [name, setName] = useState(node.name || "");
  const [player, setPlayer] = useState(node.player || playersList[0] || "玩家 1");
  const [nodeType, setNodeType] = useState<NodeType>(node.type || "decision");
  const [payoffsStr, setPayoffsStr] = useState((node.payoffs || [0, 0]).join(", "));
  const [description, setDescription] = useState(node.description || "");

  // Local state for child branches
  const [branches, setBranches] = useState<GameBranch[]>(
    node.children ? [...node.children] : []
  );

  const handleAddBranch = () => {
    const newBranchId = `b_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newTargetId = `n_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;

    const newBranch: GameBranch = {
      id: newBranchId,
      action: `选项 ${branches.length + 1}`,
      targetNode: {
        id: newTargetId,
        name: `终局 ${branches.length + 1}`,
        player: "Terminal",
        type: "terminal",
        payoffs: [1, 1],
      },
    };

    setBranches([...branches, newBranch]);
  };

  const handleUpdateBranchAction = (index: number, newAction: string) => {
    const updated = [...branches];
    updated[index] = { ...updated[index], action: newAction };
    setBranches(updated);
  };

  const handleRemoveBranch = (index: number) => {
    const updated = [...branches];
    updated.splice(index, 1);
    setBranches(updated);
  };

  const handleSave = () => {
    // Parse payoffs
    const parsedPayoffs = payoffsStr
      .split(",")
      .map((s) => parseFloat(s.trim()))
      .filter((n) => !isNaN(n));

    const updatedNode: GameNode = {
      ...node,
      name,
      player: nodeType === "terminal" ? "Terminal" : player,
      type: nodeType,
      payoffs: nodeType === "terminal" ? (parsedPayoffs.length > 0 ? parsedPayoffs : [0, 0]) : undefined,
      description,
      children: nodeType !== "terminal" ? branches : undefined,
    };

    onSaveNode(updatedNode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold text-xs">
              编辑
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">编辑博弈树节点</h3>
              <p className="text-[11px] text-slate-500">自定义节点属性、决策者与终局收益向量</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <div className="p-6 space-y-4 overflow-y-auto text-xs text-slate-700">
          {/* Node Name */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-800">节点名称 / 标识:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如: 在位者决策, 阶段 1"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Node Type */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-800">节点类型:</label>
            <div className="grid grid-cols-3 gap-2">
              {(["decision", "chance", "terminal"] as NodeType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNodeType(t)}
                  className={`py-2 px-3 rounded-lg border text-center font-medium capitalize transition-all ${
                    nodeType === t
                      ? "bg-slate-800 text-white border-slate-800 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {t === "decision" ? "决策节点" : t === "chance" ? "概率节点" : "终局节点"}
                </button>
              ))}
            </div>
          </div>

          {/* Player Selection (if decision) */}
          {nodeType === "decision" && (
            <div className="space-y-1">
              <label className="font-semibold text-slate-800">决策者 (Player):</label>
              <select
                value={player}
                onChange={(e) => setPlayer(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              >
                {playersList.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
                <option value="自定义参与者">自定义参与者...</option>
              </select>
            </div>
          )}

          {/* Terminal Payoffs (if terminal) */}
          {nodeType === "terminal" && (
            <div className="space-y-1 bg-emerald-50/60 border border-emerald-200/80 p-3 rounded-xl">
              <label className="font-semibold text-emerald-900 flex items-center justify-between">
                <span>终局收益向量 (Payoff Vector):</span>
                <span className="text-[10px] text-emerald-700 font-normal">逗号分隔，对应各玩家收益</span>
              </label>
              <input
                type="text"
                value={payoffsStr}
                onChange={(e) => setPayoffsStr(e.target.value)}
                placeholder="例如: 2, 5 或 98, 0, 1, 0, 1"
                className="w-full border border-emerald-300 rounded-lg px-3 py-2 text-xs font-mono font-bold text-emerald-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                例如输入 <code>2, 5</code>，代表玩家1收益为 2，玩家2收益为 5。
              </p>
            </div>
          )}

          {/* Child Branches (if not terminal) */}
          {nodeType !== "terminal" && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-800">行动分支 (Action Branches):</label>
                <button
                  type="button"
                  onClick={handleAddBranch}
                  className="flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 font-semibold text-[11px] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200"
                >
                  <Plus className="w-3 h-3" />
                  <span>添加分支</span>
                </button>
              </div>

              <div className="space-y-2">
                {branches.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] text-center py-2">
                    暂无下级行动分支，请点击“添加分支”。
                  </p>
                ) : (
                  branches.map((b, idx) => (
                    <div
                      key={b.id}
                      className="flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-200"
                    >
                      <span className="text-slate-400 font-mono text-[10px] w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={b.action}
                        onChange={(e) => handleUpdateBranchAction(idx, e.target.value)}
                        placeholder="分支行动名称 (如: 进入, 默许)"
                        className="flex-1 border border-slate-200 bg-white rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveBranch(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <label className="font-semibold text-slate-800">备注说明 (可选):</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="填写该阶段博弈背景或决策逻辑..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {onDeleteNode && node.id !== "ed_root" && node.id !== "pirate_root" ? (
            <button
              onClick={() => {
                onDeleteNode(node.id);
                onClose();
              }}
              className="text-rose-600 hover:text-rose-700 font-semibold text-xs flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>删除此节点</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-100 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-900 transition-colors flex items-center space-x-1.5 shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>保存修改</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
