import { useEffect, useState } from "react";
import {
  CHAT_ITEMS,
  FIGMA_MAKE,
  H48,
  RESEARCH_HINT,
  RING_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
} from "../constants";
import type { AppState, Kit, StepNumber } from "../types";
import {
  cntKit,
  estIdea,
  fmt,
  num,
  numsIdea,
  pad,
  passedKit,
  ringOf,
  rp,
  slug,
} from "../utils/helpers";
import {
  kitText,
  landingPrompt,
  pitchItems,
  researchCompetitorPrompt,
} from "../utils/prompts";

interface Step5KitProps {
  state: AppState;
  kitCharCount: number;
  onSelectKit: (kitId: string) => void;
  onStopKit: () => void;
  onRetryKit: (kit: Kit) => void;
  onDeleteKit: (kitId: string) => void;
  onStartTimer: (kitId: string) => void;
  onToggleChecklist: (kitId: string, index: number, checked: boolean) => void;
  onUpdatePersonName: (kitId: string, index: number, name: string) => void;
  onUpdatePersonStatus: (kitId: string, index: number, status: number) => void;
  onCopy: (text: string, msg: string) => void;
  onDownload: (filename: string, content: string, mime: string) => void;
  onGoStep: (step: StepNumber) => void;
}

const ANGLE_LABELS: Record<string, string> = {
  praktis: "lebih praktis",
  murah: "lebih murah",
  cepat: "lebih cepat",
};

const TAG_STYLE = {
  jasa: "bg-[var(--coral)] text-[#0E1240]",
  produk: "bg-[var(--cobalt)] text-white",
  aplikasi: "bg-[var(--lemon)] text-[#0E1240]",
};

const RING_DOT_BG = {
  kontak: "bg-[var(--coral)]",
  komunitas: "bg-[var(--cobalt-t)]",
  follower: "bg-[var(--lemon)] border border-[var(--ink)]",
};

export function Step5Kit({
  state,
  kitCharCount,
  onSelectKit,
  onStopKit,
  onRetryKit,
  onDeleteKit,
  onStartTimer,
  onToggleChecklist,
  onUpdatePersonName,
  onUpdatePersonStatus,
  onCopy,
  onDownload,
  onGoStep,
}: Step5KitProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [confirmResetTimer, setConfirmResetTimer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeKit =
    state.kits.find((k) => k.id === state.active) || state.kits[0] || null;

  useEffect(() => {
    setConfirmResetTimer(false);
    setConfirmDelete(false);
  }, [activeKit?.id]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const renderTabs = () => {
    if (state.kits.length < 2 || !activeKit) return null;
    return (
      <div
        className="flex gap-2 overflow-x-auto pb-2 mb-3"
        role="tablist"
        aria-label="Kit uji"
      >
        {state.kits.map((k) => {
          const c = cntKit(k);
          const isCurrent = k.id === activeKit.id;
          return (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-current={isCurrent ? "true" : undefined}
              aria-selected={isCurrent}
              onClick={() => onSelectKit(k.id)}
              className={`shrink-0 max-w-[260px] text-left bg-[var(--card)] rounded-xl px-3 py-2 cursor-pointer text-[14px] ${
                isCurrent
                  ? "border-[1.5px] border-[var(--ink)] shadow-[3px_3px_0_var(--lemon)]"
                  : "border-[1.5px] border-[var(--line2)]"
              }`}
            >
              <b className="block whitespace-nowrap overflow-hidden text-ellipsis">
                {k.idea.name}
              </b>
              <span className="text-[12.5px] text-[var(--ink3)]">
                {TYPE_LABELS[k.idea.kind]} ·{" "}
                {k.status === "running"
                  ? "sedang dibuat…"
                  : k.status === "error"
                    ? "gagal"
                    : `${c.paid} dibayar · ${c.book} booking`}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  if (!activeKit) {
    return (
      <section aria-labelledby="s5-title">
        <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
          Langkah 5 dari 5 · Uji 48 Jam
        </p>
        <h1
          id="s5-title"
          className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
        >
          Validasi pra-jual
        </h1>
        <div className="bg-[var(--card)] border-2 border-dashed border-[var(--line2)] rounded-[20px] p-8 text-center grid gap-2.5 justify-items-center mt-5">
          <h2 className="text-[20px] leading-[1.2]">
            Belum ada ide yang diuji
          </h2>
          <p className="text-[15px] text-[var(--ink2)] max-w-[54ch]">
            Pilih satu ide, cek angkanya, lalu klik Lanjut: Uji 48 jam. Kamu
            akan dapat UVP, paket harga, daftar 10 kandidat, pesan pra-jual, dan
            kerangka pitch.
          </p>
          <button
            type="button"
            onClick={() => onGoStep(3)}
            className="btn-go min-h-[46px] px-5 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer whitespace-nowrap"
          >
            Lihat 10 ide
          </button>
        </div>
      </section>
    );
  }

  if (activeKit.status === "running") {
    return (
      <section aria-labelledby="s5-title">
        {renderTabs()}
        <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
          Langkah 5 dari 5 · Uji 48 Jam
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] ${
              TAG_STYLE[activeKit.idea.kind]
            }`}
          >
            {TYPE_LABELS[activeKit.idea.kind]}
          </span>
          <span className="text-[13.5px] text-[var(--ink3)]">
            dari ide #{pad(activeKit.idea.no)}
          </span>
        </div>
        <h1
          id="s5-title"
          className="text-[clamp(30px,4.4vw,46px)] leading-[1.06] mt-2.5"
        >
          {activeKit.idea.name}
        </h1>
        <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-2xl p-4 mt-4.5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-[22px] h-[22px] rounded-full border-[3px] border-[var(--line2)] border-t-[var(--cobalt-t)] animate-spin shrink-0" />
            <div className="flex-1 min-w-[200px]">
              <b className="block">
                Menyusun kit pra-jual 48 jam bersama Gemini AI…
              </b>
              <div className="text-[13.5px] text-[var(--ink3)] tabular-nums">
                {kitCharCount > 0
                  ? `${(kitCharCount / 1000).toFixed(1)} ribu karakter ditulis…`
                  : "Biasanya 15–40 detik."}
              </div>
            </div>
            <button
              type="button"
              onClick={onStopKit}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--danger)] text-white font-bold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Stop
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (activeKit.status === "error") {
    return (
      <section aria-labelledby="s5-title">
        {renderTabs()}
        <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
          Langkah 5 dari 5 · Uji 48 Jam
        </p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] ${
              TAG_STYLE[activeKit.idea.kind]
            }`}
          >
            {TYPE_LABELS[activeKit.idea.kind]}
          </span>
          <span className="text-[13.5px] text-[var(--ink3)]">
            dari ide #{pad(activeKit.idea.no)}
          </span>
        </div>
        <h1
          id="s5-title"
          className="text-[clamp(30px,4.4vw,46px)] leading-[1.06] mt-2.5"
        >
          {activeKit.idea.name}
        </h1>
        <div className="bg-[var(--warnbg)] rounded-2xl p-4 mt-4.5 grid gap-2.5">
          <b>Kit belum jadi.</b>
          <span>{activeKit.error}</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onRetryKit(activeKit)}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--cobalt)] text-white font-bold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => onDeleteKit(activeKit.id)}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] text-[var(--ink2)] font-bold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Hapus
            </button>
          </div>
        </div>
      </section>
    );
  }

  const d = activeKit.data || {};
  const idea = activeKit.idea;
  const packages = Array.isArray(d.packages) ? d.packages : [];
  const chat = d.chat || {};
  const n = numsIdea(idea, state);
  const c = cntKit(activeKit);
  const isPassed = passedKit(activeKit);
  const filledSlots = Math.min(3, c.book + c.paid);

  // Clock calculation
  let clockStr = "48:00:00";
  let clockPct = 0;
  let clockNote = "Mulai saat kamu siap mengirim pesan pertama.";
  if (activeKit.start) {
    const left = activeKit.start + H48 - nowMs;
    if (left <= 0) {
      clockStr = "00:00:00";
      clockPct = 100;
      clockNote = isPassed
        ? "Lolos uji 48 jam."
        : "Waktu habis. Lihat bagian Setelah 48 jam.";
    } else {
      const s = Math.floor(left / 1000);
      clockStr = [
        Math.floor(s / 3600),
        Math.floor((s % 3600) / 60),
        s % 60,
      ]
        .map(pad)
        .join(":");
      clockPct = Number(((1 - left / H48) * 100).toFixed(1));
      clockNote =
        "Berakhir " +
        new Date(activeKit.start + H48).toLocaleString("id-ID", {
          weekday: "long",
          hour: "2-digit",
          minute: "2-digit",
        });
    }
  }

  // Cost check
  const est = estIdea(idea, state.kits);
  const checkCost = n.price ? n.cost : est.cost;
  const lowPackages =
    checkCost !== null && checkCost !== undefined
      ? packages.filter((p) => {
          const pr = num(p.priceNum) || num(p.price);
          return pr > 0 && pr <= checkCost;
        })
      : [];

  const handleTimerClick = () => {
    if (activeKit.start && !confirmResetTimer) {
      setConfirmResetTimer(true);
      return;
    }
    setConfirmResetTimer(false);
    onStartTimer(activeKit.id);
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setConfirmDelete(false);
    onDeleteKit(activeKit.id);
  };

  const renderSection = (
    no: number,
    title: string,
    sub: string,
    body: React.ReactNode
  ) => (
    <section className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
          {no}
        </span>
        <h2 className="text-[20px] leading-[1.2]">{title}</h2>
        {sub && (
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">{sub}</p>
        )}
      </div>
      {body}
    </section>
  );

  return (
    <section aria-labelledby="s5-title">
      {renderTabs()}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5.5 items-stretch">
        <div>
          <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
            Langkah 5 dari 5 · Uji 48 Jam
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] ${
                TAG_STYLE[idea.kind]
              }`}
            >
              {TYPE_LABELS[idea.kind]}
            </span>
            <span className="text-[13.5px] text-[var(--ink3)]">
              dari ide #{pad(idea.no)} · dibuat {activeKit.created}
            </span>
          </div>
          <h1
            id="s5-title"
            className="text-[clamp(30px,4.4vw,46px)] leading-[1.06] mt-2.5"
          >
            {idea.name}
          </h1>
          <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
            {idea.pitch}
          </p>

          <div className="flex flex-wrap gap-2 mt-3 items-center">
            {n.price ? (
              <>
                <span className="bg-[var(--field)] rounded-lg px-3 py-1.5 text-[14px] font-bold whitespace-nowrap tabular-nums">
                  Harga {rp(n.price)}
                </span>
                <span className="bg-[var(--field)] rounded-lg px-3 py-1.5 text-[14px] font-bold whitespace-nowrap tabular-nums">
                  Profit/unit {rp(n.profit)}
                </span>
                {n.need > 0 && (
                  <span className="bg-[var(--field)] rounded-lg px-3 py-1.5 text-[14px] font-bold whitespace-nowrap tabular-nums">
                    Target {fmt(n.need)} pembeli/bulan
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onGoStep(4)}
                  className="min-h-[40px] px-3 py-1.5 rounded-[10px] text-[var(--ink2)] font-bold text-[14px] cursor-pointer hover:text-[var(--ink)] whitespace-nowrap"
                >
                  Ubah angka
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onGoStep(4)}
                className="min-h-[40px] px-3 py-1.5 rounded-[10px] text-[var(--ink2)] font-bold text-[14px] cursor-pointer hover:text-[var(--ink)] whitespace-nowrap"
              >
                Hitung angka dulu
              </button>
            )}
          </div>

          <p className="bg-[var(--field)] rounded-xl px-3.5 py-2.5 mt-4 text-[15px]">
            <b>Target 48 jam:</b> 1 pesanan dibayar <b>atau</b> 3 booking dari
            kandidatmu. Like dan pujian belum dihitung.
          </p>

          <div className="flex flex-wrap gap-2.5 mt-3.5 items-center">
            <button
              type="button"
              onClick={() =>
                onDownload(
                  `kit-pra-jual-${slug(idea.name)}.txt`,
                  kitText(activeKit, state),
                  "text/plain;charset=utf-8"
                )
              }
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--cobalt)] text-white font-bold text-[14px] cursor-pointer hover:brightness-110 whitespace-nowrap"
            >
              Unduh kit (.txt)
            </button>
            <button
              type="button"
              onClick={() =>
                onCopy(kitText(activeKit, state), "Semua isi kit disalin")
              }
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
            >
              Salin semua isi kit
            </button>
            <button
              type="button"
              onClick={handleDeleteClick}
              className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-bold text-[14px] cursor-pointer whitespace-nowrap ${
                confirmDelete
                  ? "bg-[var(--danger)] text-white"
                  : "text-[var(--ink2)] hover:text-[var(--ink)]"
              }`}
            >
              {confirmDelete ? "Klik lagi untuk hapus" : "Hapus kit"}
            </button>
          </div>
        </div>

        <div className="bg-[var(--band)] text-white rounded-[22px] p-5 grid gap-2 content-start">
          <span className="text-[14px] font-bold opacity-88">
            Sisa waktu uji
          </span>
          <div className="font-display font-bold text-[clamp(34px,5vw,44px)] leading-none tabular-nums tracking-[-0.02em]">
            {clockStr}
          </div>
          <div className="h-1.5 bg-white/20 rounded-sm overflow-hidden my-1">
            <div
              className="h-full bg-[var(--lemon)] transition-all duration-300"
              style={{ width: `${clockPct}%` }}
            />
          </div>
          <p className="text-[13.5px] opacity-90 min-h-[1.5em] mb-1.5">
            {clockNote}
          </p>

          <span className="text-[14px] font-bold opacity-88">
            Booking &amp; dibayar
          </span>
          <div className="flex gap-2 items-center">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`w-10 h-10 rounded-[11px] border-2 grid place-items-center font-extrabold text-[16px] ${
                  filledSlots > idx
                    ? "bg-[var(--lemon)] border-[var(--lemon)] text-[#0E1240]"
                    : "border-white/60 text-white"
                }`}
              >
                {filledSlots > idx ? "✓" : idx + 1}
              </span>
            ))}
            {isPassed && (
              <span className="bg-[var(--lemon)] text-[#0E1240] rounded-lg px-2.5 py-1 font-extrabold text-[13.5px]">
                Lolos!
              </span>
            )}
          </div>
          <p className="text-[13.5px] opacity-90 tabular-nums mb-1.5">
            {c.paid} dibayar · {c.book} booking · {c.sent} dikirim
          </p>

          <button
            type="button"
            onClick={handleTimerClick}
            className="btn-go min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer whitespace-nowrap"
          >
            {confirmResetTimer
              ? "Klik lagi untuk mulai ulang"
              : activeKit.start
                ? "Mulai ulang hitungan"
                : "Mulai 48 jam sekarang"}
          </button>
        </div>
      </div>

      {renderSection(
        1,
        "UVP dan celah pasar",
        "Ada kompetitor? Bagus, berarti pasarnya ada. Isi celah yang belum mereka isi.",
        <>
          {Array.isArray(d.gaps) && d.gaps.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 list-none m-0 p-0">
              {d.gaps.map((g, idx) => (
                <li
                  key={idx}
                  className="bg-[var(--field)] rounded-[14px] px-3.5 py-3 text-[14.5px] grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 items-start"
                >
                  <b className="font-display font-bold text-[14px] text-[var(--cobalt-t)]">
                    {idx + 1}
                  </b>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="font-display font-bold text-[clamp(21px,2.8vw,28px)] leading-[1.25] tracking-[-0.015em] bg-[var(--lemon)] text-[#0E1240] rounded-2xl px-5 py-4.5">
            {d.uvp || d.headline}
          </p>

          {d.angle && ANGLE_LABELS[d.angle] && (
            <p className="text-[15px] text-[var(--ink2)]">
              Sudut UVP: <b>{ANGLE_LABELS[d.angle]}</b> dari opsi umum.
            </p>
          )}
          {d.subline && (
            <p className="text-[15px] text-[var(--ink2)]">{d.subline}</p>
          )}
          {d.guarantee && (
            <p className="text-[15px] text-[var(--ink2)]">
              <b>Jaminan:</b> {d.guarantee}
            </p>
          )}

          <div>
            <button
              type="button"
              onClick={() =>
                onCopy(
                  [d.uvp || d.headline, d.subline].filter(Boolean).join("\n"),
                  "UVP disalin"
                )
              }
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
            >
              Salin UVP
            </button>
          </div>

          <div className="grid gap-2 border-[1.5px] border-dashed border-[var(--line2)] rounded-[14px] p-3.5 text-[14.5px]">
            <div>
              <b>Celah di atas masih tebakan AI.</b> Cek dengan riset kompetitor
              sungguhan: salin prompt ini, lalu perbarui UVP-mu dari hasilnya.
            </div>
            <span className="text-[13.5px] text-[var(--ink3)]">
              {RESEARCH_HINT}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    researchCompetitorPrompt(activeKit),
                    "Prompt riset kompetitor disalin"
                  )
                }
                className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--cobalt)] text-white font-bold text-[14px] cursor-pointer hover:brightness-110 whitespace-nowrap"
              >
                Salin prompt riset kompetitor
              </button>
              <a
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] inline-flex items-center hover:border-[var(--ink3)] whitespace-nowrap"
              >
                Buka Gemini AI ↗
              </a>
            </div>
          </div>
        </>
      )}

      {renderSection(
        2,
        "Paket dan harga",
        "",
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {packages.map((p, idx) => (
              <div
                key={idx}
                className="border-[1.5px] border-[var(--line2)] rounded-2xl px-4 py-3.5 grid gap-1.5 content-start"
              >
                <b>{p.name}</b>
                <span className="font-display font-bold text-[21px] leading-[1.15] tabular-nums">
                  {p.price}
                </span>
                <ul className="mt-1 pl-4.5 text-[14.5px] grid gap-1 list-disc">
                  {(p.includes || []).map((inc, j) => (
                    <li key={j}>{inc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {checkCost !== null &&
            checkCost !== undefined &&
            (lowPackages.length > 0 ? (
              <p className="text-[14px] bg-[var(--warnbg)] rounded-xl px-3 py-2.5">
                <b>Cek dulu:</b> biaya per pesanan diperkirakan {rp(checkCost)},
                tapi paket {lowPackages.map((p) => p.name).join(", ")} tidak
                lebih mahal dari itu. Naikkan harganya sebelum ditawarkan supaya
                tidak rugi.
              </p>
            ) : (
              <p className="text-[13.5px] text-[var(--ink3)]">
                Biaya per pesanan diperkirakan {rp(checkCost)}
                {n.price ? "" : " (tebakan AI)"}, jadi semua paket masih untung.
              </p>
            ))}
        </>
      )}

      {renderSection(
        3,
        "MVP: versi pertama",
        "Bikin yang jalan, bukan yang “wah”. Fokus ke 1 masalah, rilis, lalu perbaiki dari masukan.",
        <>
          <ul className="list-none m-0 p-0 grid gap-2">
            {(d.firstVersion || []).map((stepText, idx) => {
              const checked = Boolean(activeKit.done[idx]);
              return (
                <li key={idx}>
                  <label
                    className={`flex gap-3 items-start cursor-pointer px-3.5 py-2.5 border-[1.5px] border-[var(--line)] rounded-xl font-medium ${
                      checked ? "bg-[var(--field)]" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onToggleChecklist(activeKit.id, idx, e.target.checked)
                      }
                      className="w-5 h-5 mt-0.5 accent-[var(--cobalt)] shrink-0"
                    />
                    <span
                      className={
                        checked ? "line-through text-[var(--ink3)]" : ""
                      }
                    >
                      {stepText}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {Array.isArray(d.tools) && d.tools.length > 0 && (
            <p className="text-[13.5px] text-[var(--ink3)]">
              <b>Alat:</b> {d.tools.join(" · ")}
            </p>
          )}
        </>
      )}

      {renderSection(
        4,
        "Landing page di Figma Make",
        "Template prompt di bawah sudah terisi dari idemu. Ganti [62nomorWA] dengan nomor WhatsApp-mu, misalnya 6281234567890.",
        <>
          <pre className="bg-[var(--field)] border-[1.5px] border-dashed border-[var(--line2)] rounded-[14px] px-4 py-3.5 whitespace-pre-wrap text-[14.5px] font-sans m-0">
            {landingPrompt(activeKit)}
          </pre>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onCopy(landingPrompt(activeKit), "Prompt Figma Make disalin")
              }
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--cobalt)] text-white font-bold text-[14px] cursor-pointer hover:brightness-110 whitespace-nowrap"
            >
              Salin prompt Figma Make
            </button>
            <a
              href={FIGMA_MAKE}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] inline-flex items-center hover:border-[var(--ink3)] whitespace-nowrap"
            >
              Buka Figma Make ↗
            </a>
          </div>
          <ol className="pl-5 text-[14.5px] grid gap-1 list-decimal m-0">
            <li>Tempel prompt di Figma Make, tunggu halamannya jadi.</li>
            <li>
              Lihat preview, minta revisi lewat chat kalau ada yang kurang pas.
            </li>
            <li>
              Cek angka dan klaim buatan AI: hapus statistik, testimoni, atau
              kontak yang tidak benar.
            </li>
            <li>
              Publish, lalu salin link-nya ke pesan pra-jual di bagian 6.
            </li>
          </ol>
        </>
      )}

      {renderSection(
        5,
        "10 kandidat yang kamu kenal",
        "Tulis nama aslinya, lalu ubah statusnya setiap ada perkembangan. Sulit menemukan 10 orang yang mungkin membeli? Itu tanda untuk menimbang ulang idemu.",
        <div className="grid gap-2">
          {activeKit.people.map((p, idx) => {
            const st = Number(p.status) || 0;
            const rk = ringOf(p.ring);
            const rowStyle =
              st === 3
                ? "border-[var(--ok)] bg-[var(--person3-bg)]"
                : st === 2
                  ? "border-[var(--cobalt-t)] bg-[var(--person2-bg)]"
                  : st === 1
                    ? "border-[var(--line2)]"
                    : "border-[var(--line)]";
            return (
              <div
                key={idx}
                className={`grid grid-cols-1 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_150px] gap-2.5 items-center border-[1.5px] rounded-[14px] px-3 py-2.5 ${rowStyle}`}
              >
                <div className="text-[14.5px] font-bold grid grid-cols-[14px_minmax(0,1fr)] gap-x-2.5 gap-y-0.5 items-start">
                  <span
                    title={RING_LABELS[rk]}
                    aria-hidden="true"
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 ${RING_DOT_BG[rk]}`}
                  />
                  <span>{p.who}</span>
                  {p.from && (
                    <small className="col-start-2 text-[var(--ink3)] text-[13px] font-medium">
                      Kenal dari: {p.from}
                    </small>
                  )}
                  {p.why && (
                    <small className="col-start-2 text-[var(--ink3)] text-[13px] font-medium">
                      {p.why}
                    </small>
                  )}
                </div>

                <input
                  type="text"
                  value={p.name}
                  onChange={(e) =>
                    onUpdatePersonName(activeKit.id, idx, e.target.value)
                  }
                  placeholder="Nama orangnya"
                  aria-label={`Nama kandidat ke-${idx + 1}`}
                  className="w-full min-h-[42px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2 text-[15px] outline-none focus:border-[var(--cobalt-t)]"
                />

                <select
                  value={st}
                  onChange={(e) =>
                    onUpdatePersonStatus(
                      activeKit.id,
                      idx,
                      Number(e.target.value)
                    )
                  }
                  aria-label={`Status kandidat ke-${idx + 1}`}
                  className="w-full min-h-[42px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2 text-[15px] outline-none select-chevron cursor-pointer focus:border-[var(--cobalt-t)]"
                >
                  {STATUS_LABELS.map((label, val) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {renderSection(
        6,
        "Pesan pra-jual",
        "Satu pesan pendek dan personal untuk tiap kandidat. Ganti [nama] dan sesuaikan dengan gayamu.",
        <div className="grid gap-4">
          {CHAT_ITEMS.map(([key, label, hint]) => {
            const msg = chat[key];
            if (!msg) return null;
            return (
              <div key={key}>
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <b>{label}</b>
                  <span className="text-[13.5px] text-[var(--ink3)] flex-1">
                    {hint}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(msg, "Pesan disalin")}
                    className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
                  >
                    Salin
                  </button>
                </div>
                <div className="max-w-[600px] bg-[var(--bub-bg)] text-[var(--ink)] rounded-[16px_16px_16px_4px] px-3.5 py-3 whitespace-pre-wrap text-[15px]">
                  {msg}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {Array.isArray(d.objections) &&
        d.objections.length > 0 &&
        renderSection(
          7,
          "Kalau mereka ragu",
          "",
          <div className="grid gap-3">
            {d.objections.map((o, idx) => (
              <div
                key={idx}
                className="border border-[var(--line2)] bg-[var(--field)] rounded-xl px-4 py-3 grid gap-1"
              >
                <b className="text-[var(--ink)]">“{o?.q}”</b>
                <span className="text-[var(--ink2)]">{o?.a}</span>
              </div>
            ))}
          </div>
        )}

      {d.caption &&
        renderSection(
          8,
          "Status dan caption",
          "Untuk lingkar 3. Tetap utamakan chat langsung ke kandidat.",
          <>
            <div className="max-w-[600px] bg-[var(--bub-bg)] text-[var(--ink)] rounded-[16px_16px_16px_4px] px-3.5 py-3 whitespace-pre-wrap text-[15px]">
              {d.caption}
            </div>
            <div>
              <button
                type="button"
                onClick={() => onCopy(d.caption || "", "Caption disalin")}
                className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
              >
                Salin caption
              </button>
            </div>
          </>
        )}

      {renderSection(
        9,
        "Kerangka pitch 4 menit",
        "Terisi otomatis dari angka dan status kandidatmu.",
        <>
          <ol className="list-none m-0 p-0 grid gap-2">
            {pitchItems(activeKit, state).map(([title, dur, desc], idx) => (
              <li
                key={title}
                className="grid grid-cols-[34px_minmax(0,1fr)_auto] gap-3 items-start border-[1.5px] border-[var(--line)] rounded-[14px] px-3.5 py-3"
              >
                <span className="w-[34px] h-[34px] rounded-[10px] bg-[var(--cobalt)] text-white grid place-items-center font-display font-bold text-[14px]">
                  {idx + 1}
                </span>
                <div>
                  <b className="block">{title}</b>
                  <span className="text-[15px] text-[var(--ink2)]">{desc}</span>
                </div>
                <span className="text-[13px] font-extrabold text-[var(--ink3)] whitespace-nowrap">
                  {dur}
                </span>
              </li>
            ))}
          </ol>
          <div>
            <button
              type="button"
              onClick={() =>
                onCopy(
                  pitchItems(activeKit, state)
                    .map(([t, du, x], idx) => `${idx + 1}. ${t} (${du}): ${x}`)
                    .join("\n"),
                  "Kerangka pitch disalin"
                )
              }
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
            >
              Salin kerangka pitch
            </button>
          </div>
        </>
      )}

      {renderSection(
        10,
        "Setelah 48 jam",
        "",
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-[var(--field)] rounded-[14px] px-4 py-3.5 grid gap-1 content-start">
            <b>Kumpulkan bukti</b>
            <p>{d.proof}</p>
          </div>
          <div className="bg-[var(--field)] rounded-[14px] px-4 py-3.5 grid gap-1 content-start">
            <b>Langkah berikutnya</b>
            <p>{d.next}</p>
          </div>
        </div>
      )}
    </section>
  );
}
