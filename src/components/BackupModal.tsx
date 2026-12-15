import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from "react";
import { APP_NAME } from "../constants";
import type { AppState } from "../types";
import { normalizeState } from "../utils/helpers";

interface BackupModalProps {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onRestore: (next: AppState) => void;
  onCopy: (text: string, msg: string) => void;
  onDownload: (filename: string, content: string, mime: string) => void;
}

export function BackupModal({
  open,
  state,
  onClose,
  onRestore,
  onCopy,
  onDownload,
}: BackupModalProps) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setInput("");
    setError("");
    setDragging(false);
    const timer = window.setTimeout(() => copyBtnRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const json = JSON.stringify({
    app: APP_NAME,
    v: 1,
    saved: new Date().toISOString(),
    data: state,
  });

  const restoreFromText = (raw: string) => {
    let parsed: { app?: string; data?: unknown } | null = null;
    try {
      parsed = JSON.parse(raw.trim()) as { app?: string; data?: unknown };
    } catch {
      setError(
        "Kode tidak terbaca. Pastikan file atau teks JSON valid dan lengkap dari { sampai }."
      );
      return;
    }
    if (!parsed || parsed.app !== APP_NAME || !parsed.data) {
      setError("Ini bukan file atau kode cadangan Bengkel Ide.");
      return;
    }
    onRestore(normalizeState(parsed.data));
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      setInput(text);
      restoreFromText(text);
    } catch {
      setError("Gagal membaca file cadangan. Coba pilih file .json lain.");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    void handleFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#080A28]/50 grid place-items-center p-4 z-50"
    >
      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[22px] p-5.5 w-full max-w-[620px] max-h-[calc(100vh-32px)] overflow-auto grid gap-3.5">
        <div>
          <h2 id="mTitle" className="text-[clamp(22px,2.6vw,28px)] leading-[1.15]">
            Cadangan data
          </h2>
          <p className="text-[15px] text-[var(--ink2)] mt-1.5">
            Isian, ide, angka, dan kit tersimpan di browser ini saja. Simpan
            kode cadangan atau file .json kalau kamu mau pindah perangkat atau
            memakai komputer bersama.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            ref={copyBtnRef}
            type="button"
            onClick={() =>
              onCopy(
                json,
                "Kode cadangan disalin. Simpan di catatan atau chat ke diri sendiri."
              )
            }
            className="min-h-[46px] px-4.5 py-2.5 rounded-xl bg-[var(--cobalt)] text-white font-bold text-[15px] cursor-pointer hover:brightness-110 whitespace-nowrap"
          >
            Salin kode cadangan
          </button>
          <button
            type="button"
            onClick={() =>
              onDownload(
                "bengkel-ide-cadangan.json",
                json,
                "application/json;charset=utf-8"
              )
            }
            className="min-h-[46px] px-4.5 py-2.5 rounded-xl border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[15px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
          >
            Unduh file .json
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`grid gap-2.5 rounded-2xl border-[1.5px] border-dashed p-3.5 transition-colors ${
            dragging
              ? "border-[var(--cobalt-t)] bg-[var(--field)]"
              : "border-[var(--line2)]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="bkIn" className="font-bold text-[15px]">
              Pulihkan dari file .json atau kode cadangan
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Unggah file cadangan JSON"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
            >
              Unggah file .json
            </button>
          </div>

          <textarea
            id="bkIn"
            rows={5}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder='Seret file .json ke sini, klik Unggah file .json, atau tempel kode yang diawali {"app":"Krearive Bengkel Ide"'
            className="w-full min-h-[110px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2.5 text-[14px] font-mono outline-none focus:border-[var(--cobalt-t)]"
          />
          {error && (
            <p className="text-[13.5px] text-[var(--danger)] font-semibold">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <span className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4.5 py-2.5 rounded-xl border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[15px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => restoreFromText(input)}
            className="btn-go min-h-[46px] px-4.5 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer whitespace-nowrap"
          >
            Pulihkan
          </button>
        </div>
      </div>
    </div>
  );
}
