import "dotenv/config";
import express from "express";
import path from "path";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
const MODEL = "gemini-4-hydrogen";

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function classifyGeminiError(err: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null
        ? JSON.stringify(err)
        : String(err ?? "");
  const lower = raw.toLowerCase();

  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("rate")) {
    return {
      status: 429,
      code: "rate_limited",
      message:
        "Batas pemakaian Gemini AI sedang tercapai. Tunggu beberapa menit, lalu coba lagi.",
    };
  }
  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403") || lower.includes("401")) {
    return {
      status: 503,
      code: "auth_error",
      message:
        "Kunci API Gemini di server tidak valid atau tidak memiliki izin. Periksa panel Settings > Secrets.",
    };
  }
  if (lower.includes("400") || lower.includes("too large") || lower.includes("token")) {
    return {
      status: 400,
      code: "prompt_too_large",
      message: "Isianmu terlalu panjang. Ringkas sedikit lalu coba lagi.",
    };
  }
  if (lower.includes("safety") || lower.includes("recitation") || lower.includes("blocked")) {
    return {
      status: 400,
      code: "refused",
      message: "Gemini AI menolak permintaan ini. Ubah beberapa isian lalu coba lagi.",
    };
  }
  return {
    status: 502,
    code: "network",
    message: "Koneksi ke Gemini AI terganggu. Coba lagi.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/gemini/stream", async (req, res) => {
    const body = req.body as { prompt?: unknown; mode?: unknown } | undefined;
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const mode = body?.mode === "kit" ? "kit" : "ideas";

    if (!prompt) {
      res.status(400).json({
        code: "empty_prompt",
        message: "Permintaan kosong. Lengkapi isian terlebih dahulu.",
      });
      return;
    }

    if (prompt.length > 35000) {
      res.status(400).json({
        code: "prompt_too_large",
        message: "Isianmu terlalu panjang. Ringkas sedikit lalu coba lagi.",
      });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        code: "missing_key",
        message:
          "Kunci API Gemini belum terpasang di server. Tambahkan GEMINI_API_KEY di panel Settings > Secrets.",
      });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const abortController = new AbortController();
    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        clientClosed = true;
        abortController.abort();
      }
    });

    const sendEvent = (event: string, data: unknown) => {
      if (clientClosed || res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const delays = [1000, 2000];
      let stream: AsyncIterable<{
        text?: string;
        candidates?: Array<{ finishReason?: string }>;
      }> | null = null;
      let lastErr: unknown = null;

      for (let attempt = 0; attempt <= delays.length; attempt++) {
        if (clientClosed) return;
        try {
          stream = await ai.models.generateContentStream({
            model: MODEL,
            contents: prompt,
            config: {
              ...(mode === "kit" ? { responseMimeType: "application/json" } : {}),
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
              abortSignal: abortController.signal,
            },
          });
          break;
        } catch (err) {
          lastErr = err;
          const info = classifyGeminiError(err);
          if (
            attempt < delays.length &&
            (info.code === "rate_limited" || info.code === "network")
          ) {
            await new Promise((r) => setTimeout(r, delays[attempt]));
            continue;
          }
          throw err;
        }
      }

      if (!stream) {
        throw lastErr ?? new Error("Failed to open Gemini stream");
      }

      let hasText = false;
      let finishReason = "";

      for await (const chunk of stream) {
        if (clientClosed) break;
        const delta = chunk.text ?? "";
        if (delta) {
          hasText = true;
          sendEvent("chunk", { delta });
        }
        const reason = chunk.candidates?.[0]?.finishReason;
        if (reason) finishReason = reason;
      }

      if (clientClosed) return;

      if (finishReason === "SAFETY" || finishReason === "RECITATION") {
        sendEvent("error", {
          code: "refused",
          message:
            "Gemini AI menolak permintaan ini. Ubah beberapa isian lalu coba lagi.",
        });
      } else if (!hasText) {
        sendEvent("error", {
          code: "empty_completion",
          message: "Gemini AI tidak memberi jawaban. Coba lagi.",
        });
      } else {
        sendEvent("done", {
          truncated: finishReason === "MAX_TOKENS",
        });
      }
    } catch (err) {
      if (!clientClosed) {
        const info = classifyGeminiError(err);
        sendEvent("error", {
          code: info.code,
          message: info.message,
        });
      }
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bengkel Ide server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
