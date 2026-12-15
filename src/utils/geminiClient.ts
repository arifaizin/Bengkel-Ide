export interface StreamOptions {
  mode: "ideas" | "kit";
  signal?: AbortSignal;
  onText?: (payload: { text: string }) => void;
}

export class GeminiStreamError extends Error {
  code: string;
  partialText?: string;

  constructor(code: string, message: string, partialText?: string) {
    super(message);
    this.name = "GeminiStreamError";
    this.code = code;
    this.partialText = partialText;
  }
}

export async function streamGemini(
  prompt: string,
  { mode, signal, onText }: StreamOptions
): Promise<{ text: string; truncated: boolean }> {
  let response: Response;
  try {
    response = await fetch("/api/gemini/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      redirect: "manual",
      body: JSON.stringify({ prompt, mode }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new GeminiStreamError("cancelled", "Dihentikan sebelum selesai.");
    }
    throw new GeminiStreamError(
      "network",
      "Koneksi ke server terputus. Coba lagi."
    );
  }

  if (
    response.type === "opaqueredirect" ||
    response.status === 401 ||
    response.status === 403
  ) {
    throw new GeminiStreamError(
      "auth_required",
      "Sesi akses ke server diblokir (sering terjadi di mode Incognito pada URL preview privat atau saat cookie pihak ketiga diblokir). Gunakan URL deployment publik atau izinkan cookie untuk situs ini."
    );
  }

  if (!response.ok) {
    let errBody: { code?: string; message?: string } | null = null;
    try {
      errBody = (await response.json()) as { code?: string; message?: string };
    } catch {
      // ignore parse failure
    }
    throw new GeminiStreamError(
      errBody?.code || "network",
      errBody?.message || "Gagal menghubungi layanan Gemini AI."
    );
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    throw new GeminiStreamError(
      "auth_required",
      "Server mengembalikan halaman login alih-alih respons AI. Pastikan aplikasi diakses lewat URL publik atau dengan sesi yang aktif."
    );
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new GeminiStreamError(
      "network",
      "Stream respons dari server tidak tersedia."
    );
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";
  let truncated = false;
  let receivedDone = false;

  const processFrame = (frame: string) => {
    const lines = frame.split("\n");
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (!dataLines.length) return;
    const rawData = dataLines.join("\n");
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(rawData) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === "chunk" && typeof parsed.delta === "string") {
      fullText += parsed.delta;
      onText?.({ text: fullText });
    } else if (eventName === "done") {
      receivedDone = true;
      truncated = Boolean(parsed.truncated);
    } else if (eventName === "error") {
      throw new GeminiStreamError(
        String(parsed.code || "network"),
        String(parsed.message || "Terjadi kendala pada Gemini AI."),
        fullText
      );
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        processFrame(frame);
      }
    }
    if (buffer.trim()) {
      processFrame(buffer);
    }
  } catch (err) {
    if (err instanceof GeminiStreamError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new GeminiStreamError(
        "cancelled",
        "Dihentikan sebelum selesai.",
        fullText
      );
    }
    throw new GeminiStreamError(
      "network",
      "Koneksi ke Gemini AI terputus. Coba lagi.",
      fullText
    );
  } finally {
    reader.releaseLock();
  }

  if (!receivedDone && !fullText.trim()) {
    throw new GeminiStreamError(
      "empty_completion",
      "Gemini AI tidak memberi jawaban. Coba lagi."
    );
  }

  return { text: fullText, truncated };
}
