/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { BackupModal } from "./components/BackupModal";
import { Step1Bekal } from "./components/Step1Bekal";
import { Step2Sekitar } from "./components/Step2Sekitar";
import { Step3Ideas } from "./components/Step3Ideas";
import { Step4Angka } from "./components/Step4Angka";
import { Step5Kit } from "./components/Step5Kit";
import { ZoneRings } from "./components/ZoneRings";
import { EXAMPLES } from "./constants";
import type {
  AppState,
  CalcEntry,
  FormState,
  FreedomState,
  Idea,
  Kit,
  KitData,
  PickSummary,
  StepNumber,
} from "./types";
import { GeminiStreamError, streamGemini } from "./utils/geminiClient";
import {
  blankForm,
  estIdea,
  kindOf,
  loadState,
  nowStr,
  numsIdea,
  parseLine,
  parseLoose,
  passedKit,
  ringOf,
  saveState,
  uid,
} from "./utils/helpers";
import { ideaPrompt, kitPrompt } from "./utils/prompts";

const STEP_NAV: Array<[StepNumber, string]> = [
  [1, "Bekal"],
  [2, "Sekitar"],
  [3, "10 Ide"],
  [4, "Angka"],
  [5, "Uji 48 Jam"],
];

const REQ_FIELDS: Array<{ key: keyof FormState; step: 1 | 2 }> = [
  { key: "skills", step: 1 },
  { key: "complaints", step: 2 },
  { key: "buyer", step: 2 },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [step, setStep] = useState<StepNumber>(() =>
    loadState().ideas.length > 0 ? 3 : 1
  );
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [resetConfirm, setResetConfirm] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  // Step 3 streaming feedback state
  const [progTitle, setProgTitle] = useState(
    "Membaca bekal dan lingkaranmu bersama Gemini AI…"
  );
  const [progSub, setProgSub] = useState(
    "Biasanya ide pertama muncul dalam 10–30 detik."
  );
  const [noticeError, setNoticeError] = useState<string | null>(null);
  const [ideasTruncated, setIdeasTruncated] = useState(false);

  // Step 5 streaming feedback state
  const [kitCharCount, setKitCharCount] = useState(0);

  // Toast state
  const [toastMsg, setToastMsg] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const exIdxRef = useRef(-1);
  const abortRef = useRef<AbortController | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastOpen(false), 2800);
  }, []);

  // Debounced localStorage persistence
  useEffect(() => {
    const id = window.setTimeout(() => saveState(state), 250);
    return () => window.clearTimeout(id);
  }, [state]);

  const go = useCallback((nextStep: StepNumber) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const copyText = useCallback(
    (text: string, okMsg: string) => {
      const fallback = () => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.className = "fixed -left-[9999px] opacity-0";
        document.body.appendChild(ta);
        ta.select();
        let copied = false;
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        ta.remove();
        showToast(
          copied
            ? okMsg
            : "Tidak bisa menyalin otomatis. Pilih teksnya lalu salin manual."
        );
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(okMsg), fallback);
      } else {
        fallback();
      }
    },
    [showToast]
  );

  const downloadBlob = useCallback(
    (filename: string, content: string, mime: string) => {
      try {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(`File ${filename} diunduh.`);
      } catch {
        showToast("Unduhan gagal. Gunakan tombol Salin.");
      }
    },
    [showToast]
  );

  const handleFieldChange = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setErrors((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
      setState((prev) => ({
        ...prev,
        form: { ...prev.form, [key]: value },
      }));
    },
    []
  );

  const validateUpTo = useCallback(
    (upTo: 1 | 2): boolean => {
      const missing = REQ_FIELDS.filter(
        (r) => r.step <= upTo && !String(state.form[r.key] ?? "").trim()
      );
      const nextErr: Record<string, boolean> = {};
      missing.forEach((m) => {
        nextErr[m.key] = true;
      });
      setErrors(nextErr);
      if (missing.length > 0) {
        const first = missing[0];
        go(first.step);
        window.setTimeout(() => {
          document.getElementById(first.key)?.focus();
        }, 120);
        showToast(`Lengkapi ${missing.length} isian wajib yang ditandai merah`);
        return false;
      }
      return true;
    },
    [go, showToast, state.form]
  );

  const handleFillExample = () => {
    let idx: number;
    do {
      idx = Math.floor(Math.random() * EXAMPLES.length);
    } while (idx === exIdxRef.current && EXAMPLES.length > 1);
    exIdxRef.current = idx;
    const ex = EXAMPLES[idx];
    setErrors({});
    setState((prev) => ({
      ...prev,
      form: { ...ex.form, circles: [...ex.form.circles] },
    }));
    showToast(`Contoh isian: ${ex.label}`);
  };

  const handleResetForm = () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      window.setTimeout(() => setResetConfirm(false), 3500);
      return;
    }
    setResetConfirm(false);
    setErrors({});
    setState((prev) => ({
      ...prev,
      form: blankForm(),
    }));
    showToast("Isian dikosongkan");
  };

  const handleGenerateIdeas = async () => {
    if (busy) {
      showToast("Tunggu proses yang sedang berjalan selesai");
      return;
    }
    if (!validateUpTo(2)) return;

    const prevSnapshot = {
      ideas: state.ideas,
      pick: state.pick,
      stamp: state.stamp,
      sel: state.sel,
    };

    setNoticeError(null);
    setIdeasTruncated(false);
    setProgTitle("Membaca bekal dan lingkaranmu bersama Gemini AI…");
    setProgSub("Biasanya ide pertama muncul dalam 10–30 detik.");
    setBusy(true);
    setState((prev) => ({ ...prev, ideas: [], pick: null, sel: null }));
    go(3);

    const ctl = new AbortController();
    abortRef.current = ctl;

    const collectedIdeas: Idea[] = [];
    let collectedPick: PickSummary | null = null;

    const processLines = (text: string, final: boolean) => {
      const lines = String(text || "").split("\n");
      if (!final) lines.pop();
      const objs = lines.map(parseLine).filter(Boolean) as Array<
        Record<string, unknown>
      >;
      const ideaObjs = objs
        .filter((o) => o.type !== "pick" && typeof o.name === "string" && o.name)
        .slice(0, 10);

      let changed = false;
      for (let i = collectedIdeas.length; i < ideaObjs.length; i++) {
        const raw = ideaObjs[i];
        const parsedIdea: Idea = {
          ...(raw as unknown as Idea),
          no: Number(raw.no) || i + 1,
          kind: kindOf(raw.kind),
          firstRing: ringOf(raw.firstRing),
        };
        collectedIdeas.push(parsedIdea);
        changed = true;
      }

      const pickObj = objs.find((o) => o.type === "pick");
      if (pickObj && !collectedPick) {
        collectedPick = {
          no: Number(pickObj.no) || 1,
          why: String(pickObj.why || ""),
          ladder: pickObj.ladder ? String(pickObj.ladder) : undefined,
        };
        changed = true;
      }

      if (changed) {
        const snapshotIdeas = [...collectedIdeas];
        const snapshotPick = collectedPick;
        setState((prev) => ({
          ...prev,
          ideas: snapshotIdeas,
          pick: snapshotPick,
        }));
        const last = snapshotIdeas[snapshotIdeas.length - 1];
        setProgTitle(
          snapshotIdeas.length < 10
            ? `Menulis ide ke-${snapshotIdeas.length + 1}…`
            : "Menimbang ide terbaik…"
        );
        setProgSub(
          last
            ? `${snapshotIdeas.length} dari 10 ide siap. Terakhir: ${last.name}`
            : ""
        );
      }
    };

    let err: GeminiStreamError | null = null;
    let truncated = false;

    try {
      const result = await streamGemini(ideaPrompt(state.form), {
        mode: "ideas",
        signal: ctl.signal,
        onText: ({ text }) => processLines(text, false),
      });
      processLines(result.text, true);
      truncated = result.truncated;
    } catch (e) {
      if (e instanceof GeminiStreamError) {
        if (e.partialText) processLines(e.partialText, true);
        err = e;
      } else {
        err = new GeminiStreamError(
          "network",
          "Koneksi ke Gemini AI terputus. Coba lagi."
        );
      }
    }

    abortRef.current = null;
    setBusy(false);

    if (!collectedIdeas.length && prevSnapshot.ideas.length) {
      setState((prev) => ({
        ...prev,
        ideas: prevSnapshot.ideas,
        pick: prevSnapshot.pick,
        stamp: prevSnapshot.stamp,
        sel: prevSnapshot.sel,
      }));
    } else if (collectedIdeas.length) {
      const stamp = nowStr();
      const firstSel = collectedPick
        ? Number((collectedPick as PickSummary).no)
        : collectedIdeas[0].no;
      setState((prev) => ({
        ...prev,
        ideas: [...collectedIdeas],
        pick: collectedPick,
        stamp,
        sel: firstSel,
      }));
    }

    if (err) {
      if (err.code === "cancelled") {
        showToast(`Dihentikan. ${collectedIdeas.length} ide tersimpan.`);
      } else {
        setNoticeError(err.message);
      }
    } else if (!collectedIdeas.length) {
      setNoticeError("Jawaban tidak terbaca. Klik Coba lagi.");
    } else if (truncated) {
      setIdeasTruncated(true);
    } else {
      showToast(
        `${collectedIdeas.length} ide siap. Pilih satu untuk diuji 48 jam.`
      );
    }
  };

  const generateKit = async (idea: Idea) => {
    if (busy) {
      showToast("Tunggu proses yang sedang berjalan selesai");
      return;
    }

    const kitId = uid();
    const initialKit: Kit = {
      id: kitId,
      idea: JSON.parse(JSON.stringify(idea)) as Idea,
      status: "running",
      data: null,
      people: [],
      done: {},
      start: null,
      created: nowStr(),
    };

    setKitCharCount(0);
    setBusy(true);
    setState((prev) => ({
      ...prev,
      kits: [initialKit, ...prev.kits],
      active: kitId,
    }));
    go(5);

    const ctl = new AbortController();
    abortRef.current = ctl;

    try {
      const result = await streamGemini(kitPrompt(idea, state), {
        mode: "kit",
        signal: ctl.signal,
        onText: ({ text }) => setKitCharCount(text.length),
      });
      const parsed = parseLoose(result.text) as KitData | null;
      if (!parsed || typeof parsed !== "object" || !(parsed.uvp || parsed.headline)) {
        throw new GeminiStreamError(
          "invalid_json",
          "Jawaban terpotong atau tidak terbaca. Coba lagi."
        );
      }

      const people = (Array.isArray(parsed.people) ? parsed.people : [])
        .slice(0, 10)
        .map((p) => ({
          ring: ringOf(p?.ring),
          who: String(p?.who || ""),
          from: String(p?.from || ""),
          why: String(p?.why || ""),
          name: "",
          status: 0,
        }));
      while (people.length < 10) {
        people.push({
          ring: "kontak",
          who: "Orang lain yang kamu kenal",
          from: "",
          why: "",
          name: "",
          status: 0,
        });
      }

      setState((prev) => ({
        ...prev,
        kits: prev.kits.map((k) =>
          k.id === kitId
            ? { ...k, status: "done", data: parsed, people }
            : k
        ),
      }));
      showToast("Kit uji 48 jam siap");
    } catch (e) {
      const msg =
        e instanceof GeminiStreamError
          ? e.message
          : "Koneksi ke Gemini AI terputus. Coba lagi.";
      setState((prev) => ({
        ...prev,
        kits: prev.kits.map((k) =>
          k.id === kitId ? { ...k, status: "error", error: msg } : k
        ),
      }));
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  };

  const handleStartKit = (idea: Idea) => {
    if (busy) {
      showToast("Tunggu proses yang sedang berjalan selesai");
      return;
    }
    const existing = state.kits.find(
      (k) => k.status === "done" && k.idea.name === idea.name
    );
    setState((prev) => ({
      ...prev,
      sel: idea.no,
      active: existing ? existing.id : prev.active,
    }));
    if (existing) {
      go(5);
      return;
    }
    void generateKit(idea);
  };

  const handleUpdateFreedom = (key: keyof FreedomState, value: string) => {
    setState((prev) => ({
      ...prev,
      freedom: { ...prev.freedom, [key]: value },
    }));
  };

  const handleUpdateCalc = (
    ideaName: string,
    key: keyof CalcEntry,
    value: string
  ) => {
    setState((prev) => {
      const idea = prev.ideas.find((i) => i.name === ideaName);
      const existing = prev.calc[ideaName];
      let base: CalcEntry;
      if (existing) {
        base = existing;
      } else if (idea) {
        const est = estIdea(idea, prev.kits);
        base = {
          market: "",
          price: est.price || "",
          cost: est.cost === null ? "" : est.cost,
          kw: idea.keyword || "",
        };
      } else {
        base = { market: "", price: "", cost: "", kw: "" };
      }
      return {
        ...prev,
        calc: {
          ...prev.calc,
          [ideaName]: { ...base, [key]: value },
        },
      };
    });
  };

  const selectedIdea =
    state.ideas.find((i) => Number(i.no) === Number(state.sel)) || null;

  const stepDone: Record<StepNumber, boolean> = {
    1: Boolean(state.form.skills.trim()),
    2:
      Boolean(state.form.complaints.trim()) &&
      Boolean(state.form.buyer.trim()),
    3: state.ideas.length > 0,
    4: Boolean(selectedIdea && numsIdea(selectedIdea, state).need > 0),
    5: state.kits.some(passedKit),
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[var(--band)] text-white md:sticky md:top-0 z-30">
        <div className="max-w-[1180px] mx-auto px-[max(4vw,16px)] py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="w-10 h-10 shrink-0"
            >
              <rect width="40" height="40" rx="11" fill="#FFE24A" />
              <path
                d="M12.5 9.5v21"
                stroke="#0E1240"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M27 9.5 17.5 20 27 30.5"
                fill="none"
                stroke="#0E1240"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="30.5" cy="20" r="3.4" fill="#FF6A4D" />
            </svg>
            <div className="whitespace-nowrap">
              <b className="block font-display font-bold text-[17px] leading-[1.1]">
                Krearive
              </b>
              <small className="block text-[13px] font-semibold opacity-82">
                Bengkel Ide
              </small>
            </div>
          </div>

          <nav
            aria-label="Langkah"
            className="flex gap-0.5 flex-1 justify-center flex-wrap order-3 basis-full md:order-none md:basis-auto"
          >
            {STEP_NAV.map(([numStep, label]) => {
              const isCurrent = step === numStep;
              const isDone = stepDone[numStep] && !isCurrent;
              return (
                <button
                  key={numStep}
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => go(numStep)}
                  className={`flex items-center gap-2 rounded-full cursor-pointer font-bold text-[14.5px] min-h-[44px] whitespace-nowrap shrink-0 transition-opacity ${
                    isCurrent
                      ? "opacity-100 bg-white/14 px-3 pl-1.5"
                      : "opacity-75 hover:opacity-100 px-1.5 sm:px-3 sm:pl-1.5"
                  }`}
                >
                  <i
                    className={`not-italic w-7 h-7 rounded-full border-2 grid place-items-center text-[13px] shrink-0 ${
                      isCurrent
                        ? "bg-[var(--lemon)] border-[var(--lemon)] text-[#0E1240]"
                        : isDone
                          ? "bg-white border-white text-[#1E2BD6]"
                          : "border-current"
                    }`}
                  >
                    {numStep}
                  </i>
                  <span className={isCurrent ? "inline" : "hidden sm:inline"}>
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              if (busy) {
                showToast("Tunggu proses yang sedang berjalan selesai");
                return;
              }
              setBackupOpen(true);
            }}
            className="border-[1.5px] border-white/55 text-white rounded-full px-3.5 py-2 font-bold text-[14px] cursor-pointer min-h-[44px] hover:bg-white/12 whitespace-nowrap shrink-0"
          >
            Cadangan
          </button>
        </div>
      </header>

      <main className="max-w-[1180px] w-full mx-auto px-[max(4vw,16px)] pt-[clamp(24px,4vw,44px)] pb-14 flex-1">
        {(step === 1 || step === 2) && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-7 items-start">
            <div>
              {step === 1 ? (
                <Step1Bekal
                  form={state.form}
                  errors={errors}
                  resetConfirm={resetConfirm}
                  onChangeField={handleFieldChange}
                  onFillExample={handleFillExample}
                  onReset={handleResetForm}
                  onNext={() => {
                    if (validateUpTo(1)) go(2);
                  }}
                />
              ) : (
                <Step2Sekitar
                  form={state.form}
                  errors={errors}
                  busy={busy}
                  onChangeField={handleFieldChange}
                  onBack={() => go(1)}
                  onGenerate={() => void handleGenerateIdeas()}
                />
              )}
            </div>

            <ZoneRings
              form={state.form}
              busy={busy}
              onGenerate={() => void handleGenerateIdeas()}
            />
          </div>
        )}

        {step === 3 && (
          <Step3Ideas
            ideas={state.ideas}
            pick={state.pick}
            stamp={state.stamp}
            busy={busy}
            progressTitle={progTitle}
            progressSub={progSub}
            noticeError={noticeError}
            truncated={ideasTruncated}
            onStop={() => abortRef.current?.abort()}
            onRetry={() => void handleGenerateIdeas()}
            onSelectIdea={(no) => {
              setState((prev) => ({ ...prev, sel: no }));
              go(4);
            }}
            onGoStep={go}
          />
        )}

        {step === 4 && (
          <Step4Angka
            state={state}
            busy={busy}
            onSelectIdea={(no) => setState((prev) => ({ ...prev, sel: no }))}
            onUpdateFreedom={handleUpdateFreedom}
            onUpdateCalc={handleUpdateCalc}
            onCopy={copyText}
            onGoStep={go}
            onStartKit={handleStartKit}
          />
        )}

        {step === 5 && (
          <Step5Kit
            state={state}
            kitCharCount={kitCharCount}
            onSelectKit={(kitId) =>
              setState((prev) => ({ ...prev, active: kitId }))
            }
            onStopKit={() => abortRef.current?.abort()}
            onRetryKit={(kit) => {
              setState((prev) => ({
                ...prev,
                kits: prev.kits.filter((k) => k.id !== kit.id),
              }));
              void generateKit(kit.idea);
            }}
            onDeleteKit={(kitId) => {
              setState((prev) => {
                const remaining = prev.kits.filter((k) => k.id !== kitId);
                return {
                  ...prev,
                  kits: remaining,
                  active: remaining[0]?.id ?? null,
                };
              });
              showToast("Kit dihapus");
            }}
            onStartTimer={(kitId) => {
              setState((prev) => ({
                ...prev,
                kits: prev.kits.map((k) =>
                  k.id === kitId ? { ...k, start: Date.now() } : k
                ),
              }));
              showToast(
                "Hitung mundur 48 jam dimulai. Kirim pesan pertamamu sekarang."
              );
            }}
            onToggleChecklist={(kitId, idx, checked) => {
              setState((prev) => ({
                ...prev,
                kits: prev.kits.map((k) =>
                  k.id === kitId
                    ? { ...k, done: { ...k.done, [idx]: checked } }
                    : k
                ),
              }));
            }}
            onUpdatePersonName={(kitId, idx, name) => {
              setState((prev) => ({
                ...prev,
                kits: prev.kits.map((k) =>
                  k.id === kitId
                    ? {
                        ...k,
                        people: k.people.map((p, i) =>
                          i === idx ? { ...p, name } : p
                        ),
                      }
                    : k
                ),
              }));
            }}
            onUpdatePersonStatus={(kitId, idx, status) => {
              let newlyPassed = false;
              setState((prev) => ({
                ...prev,
                kits: prev.kits.map((k) => {
                  if (k.id !== kitId) return k;
                  const updated: Kit = {
                    ...k,
                    people: k.people.map((p, i) =>
                      i === idx ? { ...p, status } : p
                    ),
                  };
                  const nowPassed = passedKit(updated);
                  if (nowPassed && !k.passed) {
                    newlyPassed = true;
                  }
                  updated.passed = nowPassed;
                  return updated;
                }),
              }));
              if (newlyPassed) {
                showToast("Target tercapai. Ide ini lolos uji 48 jam!");
              }
            }}
            onCopy={copyText}
            onDownload={downloadBlob}
            onGoStep={go}
          />
        )}
      </main>

      <footer className="max-w-[1180px] w-full mx-auto px-[max(4vw,16px)] py-5 pb-8 border-t-[1.5px] border-[var(--line)] flex justify-between gap-4 flex-wrap text-[var(--ink3)] text-[13.5px]">
        <span>Krearive · Bengkel Ide</span>
        <span>
          Uang pertama dari orang sungguhan lebih jujur daripada seribu like.
        </span>
      </footer>

      <BackupModal
        open={backupOpen}
        state={state}
        onClose={() => setBackupOpen(false)}
        onRestore={(next) => {
          saveState(next);
          setState(next);
          setBackupOpen(false);
          showToast("Data dipulihkan");
          go(next.ideas.length > 0 ? 3 : 1);
        }}
        onCopy={copyText}
        onDownload={downloadBlob}
      />

      <div
        role="status"
        aria-live="polite"
        className={`fixed left-1/2 bottom-5 -translate-x-1/2 bg-[#0E1240] text-white px-4 py-2.5 rounded-xl font-semibold text-[14.5px] pointer-events-none transition-all duration-200 z-50 max-w-[calc(100%-32px)] shadow-[0_0_0_1px_rgba(255,255,255,0.15)] ${
          toastOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        {toastMsg}
      </div>
    </div>
  );
}
