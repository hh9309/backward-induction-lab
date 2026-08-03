var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  };
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.post("/api/gemini/diagnose", async (req, res) => {
    try {
      const { treeData, gameName, description } = req.body;
      const ai = getGenAI();
      const prompt = `\u4F60\u662F\u4E00\u4F4D\u535A\u5F08\u8BBA\u4E0E\u535A\u5F08\u6811\u5206\u6790\u4E13\u5BB6\u3002\u8BF7\u6839\u636E\u4EE5\u4E0B\u52A8\u6001\u535A\u5F08\uFF08\u5B8C\u5168\u4FE1\u606F\u52A8\u6001\u535A\u5F08\uFF09\u7ED3\u6784\u6570\u636E\uFF0C\u8FDB\u884C\u6DF1\u5EA6\u7684 AI \u7ED3\u6784\u8BCA\u65AD\u4E0E\u5B50\u535A\u5F08\u7CBE\u70BC\u7EB3\u4EC0\u5747\u8861\uFF08SPE\uFF09\u5206\u6790\u3002

\u535A\u5F08\u540D\u79F0\uFF1A${gameName || "\u81EA\u5B9A\u4E49\u535A\u5F08"}
\u8BF4\u660E\u80CC\u666F\uFF1A${description || "\u65E0"}
\u535A\u5F08\u6811\u8282\u70B9\u4E0E\u7ED3\u6784\u6570\u636E (JSON)\uFF1A
${JSON.stringify(treeData, null, 2)}

\u8BF7\u8F93\u51FA\u4E00\u4EFD\u7B26\u5408\u89C4\u8303\u7684\u7ED3\u6784\u5316\u8BCA\u65AD\u62A5\u544A\uFF08markdown\u683C\u5F0F\uFF09\uFF0C\u5FC5\u987B\u5305\u542B\u4EE5\u4E0B\u7EF4\u5EA6\uFF1A
1. **\u7ED3\u6784\u6982\u8FF0\u4E0E\u51B3\u7B56\u9636\u6BB5**\uFF1A\u5206\u6790\u53C2\u4E0E\u8005\uFF08Players\uFF09\u3001\u884C\u52A8\u8DEF\u5F84\u3001\u9636\u6BB5\u4E0E\u4FE1\u606F\u96C6\u6811\u5F62\u7ED3\u6784\u3002
2. **\u9006\u5411\u5F52\u7EB3\u4E0E SPE \u5747\u8861\u6C42\u89E3**\uFF1A\u4ECE\u7EC8\u5C40\uFF08\u53F6\u5B50\u8282\u70B9\uFF09\u9006\u5411\u63A8\u6F14\uFF0C\u6307\u51FA\u6BCF\u4E2A\u5B50\u535A\u5F08\u7684\u6700\u4F18\u53CD\u5E94\uFF0C\u8BA1\u7B97\u5E76\u603B\u7ED3\u5B50\u535A\u5F08\u7CBE\u70BC\u7EB3\u4EC0\u5747\u8861\uFF08Subgame Perfect Equilibrium\uFF09\u3002
3. **\u4E0D\u53EF\u4FE1\u5A01\u80C1\u4E0E\u52A8\u6001\u4E0D\u4E00\u81F4\u6027\u8BCA\u65AD**\uFF1A\u68C0\u67E5\u662F\u5426\u5B58\u5728\u201C\u4E0D\u53EF\u4FE1\u5A01\u6151/\u7A7A\u5934\u627F\u8BFA\u201D\uFF08Non-credible Threat / Dynamic Inconsistency\uFF09\uFF0C\u89E3\u91CA\u4E3A\u4F55\u5E38\u89C4\u7EB3\u4EC0\u5747\u8861\u53EF\u80FD\u5305\u542B\u4E0D\u53EF\u4FE1\u5A01\u80C1\uFF0C\u800C\u9006\u5411\u5F52\u7EB3\u6CD5\u5982\u4F55\u5C06\u5176\u526A\u679D\u5254\u9664\u3002
4. **\u535A\u5F08\u7B56\u7565\u542F\u793A\u4E0E\u6539\u8FDB\u5EFA\u8BAE**\uFF1A\u9488\u5BF9\u5728\u4F4D\u8005\u6216\u51B3\u7B56\u8005\u7684\u201C\u627F\u8BFA\u673A\u5236\u201D\uFF08Commitment Mechanism\uFF09\u3001\u5148\u53D1\u4F18\u52BF\uFF08First-mover advantage\uFF09\u6216\u884C\u52A8\u7ED1\u5B9A\u63D0\u51FA\u5B9E\u6218\u535A\u5F08\u5EFA\u8BAE\u3002

\u8BF7\u4F7F\u7528\u4E13\u4E1A\u4E14\u5207\u5408\u201C\u6DE1\u96C5\u5B9E\u9A8C\u5BA4\u201D\u98CE\u683C\u7684\u4E2D\u6587\uFF0C\u5B57\u6570\u63A7\u5236\u5728 600 - 1000 \u5B57\uFF0C\u6392\u7248\u6761\u7406\u6E05\u6670\u3002`;
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt
      });
      res.json({ text: response.text });
    } catch (err) {
      console.error("Error in AI diagnosis:", err);
      res.status(500).json({ error: err?.message || "AI \u7ED3\u6784\u8BCA\u65AD\u8BF7\u6C42\u5931\u8D25" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Backward Induction Lab] Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
//# sourceMappingURL=server.cjs.map
