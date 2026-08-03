import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Server-side Gemini Client
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check API
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Structural Diagnosis Route
  app.post("/api/gemini/diagnose", async (req, res) => {
    try {
      const { treeData, gameName, description } = req.body;
      const ai = getGenAI();

      const prompt = `你是一位博弈论与博弈树分析专家。请根据以下动态博弈（完全信息动态博弈）结构数据，进行深度的 AI 结构诊断与子博弈精炼纳什均衡（SPE）分析。

博弈名称：${gameName || "自定义博弈"}
说明背景：${description || "无"}
博弈树节点与结构数据 (JSON)：
${JSON.stringify(treeData, null, 2)}

请输出一份符合规范的结构化诊断报告（markdown格式），必须包含以下维度：
1. **结构概述与决策阶段**：分析参与者（Players）、行动路径、阶段与信息集树形结构。
2. **逆向归纳与 SPE 均衡求解**：从终局（叶子节点）逆向推演，指出每个子博弈的最优反应，计算并总结子博弈精炼纳什均衡（Subgame Perfect Equilibrium）。
3. **不可信威胁与动态不一致性诊断**：检查是否存在“不可信威慑/空头承诺”（Non-credible Threat / Dynamic Inconsistency），解释为何常规纳什均衡可能包含不可信威胁，而逆向归纳法如何将其剪枝剔除。
4. **博弈策略启示与改进建议**：针对在位者或决策者的“承诺机制”（Commitment Mechanism）、先发优势（First-mover advantage）或行动绑定提出实战博弈建议。

请使用专业且切合“淡雅实验室”风格的中文，字数控制在 600 - 1000 字，排版条理清晰。`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Error in AI diagnosis:", err);
      res.status(500).json({ error: err?.message || "AI 结构诊断请求失败" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Backward Induction Lab] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
