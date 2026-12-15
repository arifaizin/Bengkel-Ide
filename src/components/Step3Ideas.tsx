import { useState } from "react";
import { RING_LABELS, SCORE_KEYS, TYPE_LABELS } from "../constants";
import type {
  FilterKind,
  Idea,
  PickSummary,
  SortKind,
  StepNumber,
} from "../types";
import { c5, pad, totalScore } from "../utils/helpers";

interface Step3IdeasProps {
  ideas: Idea[];
  pick: PickSummary | null;
  stamp: string;
  busy: boolean;
  progressTitle: string;
  progressSub: string;
  noticeError: string | null;
  truncated: boolean;
  onStop: () => void;
  onRetry: () => void;
  onSelectIdea: (no: number) => void;
  onGoStep: (step: StepNumber) => void;
}

const RING_DOT_BG: Record<Idea["firstRing"], string> = {
  kontak: "bg-[var(--coral)]",
  komunitas: "bg-[var(--cobalt-t)]",
  follower: "bg-[var(--lemon)] border border-[var(--ink)]",
};

const TAG_STYLE: Record<Idea["kind"], string> = {
  jasa: "bg-[var(--coral)] text-[#0E1240]",
  produk: "bg-[var(--cobalt)] text-white",
  aplikasi: "bg-[var(--lemon)] text-[#0E1240]",
};

export function Step3Ideas({
  ideas,
  pick,
  stamp,
  busy,
  progressTitle,
  progressSub,
  noticeError,
  truncated,
  onStop,
  onRetry,
  onSelectIdea,
  onGoStep,
}: Step3IdeasProps) {
  const [filter, setFilter] = useState<FilterKind>("all");
  const [sort, setSort] = useState<SortKind>("score");

  const n = ideas.length;
  const bestPick =
    !busy && pick ? ideas.find((i) => Number(i.no) === Number(pick.no)) : null;

  const counts = { jasa: 0, produk: 0, aplikasi: 0 };
  ideas.forEach((i) => {
    counts[i.kind] = (counts[i.kind] || 0) + 1;
  });

  const filtered = ideas.filter((i) => filter === "all" || i.kind === filter);
  const sorted = [...filtered].sort(
    sort === "score" && !busy
      ? (a, b) => totalScore(b) - totalScore(a) || a.no - b.no
      : (a, b) => a.no - b.no
  );

  const progressPct = Math.min(100, n * 10);

  return (
    <section aria-labelledby="s3Title">
      <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
        Langkah 3 dari 5 · 10 Ide
      </p>
      <h1
        id="s3Title"
        className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
      >
        {busy
          ? "Menyusun 10 ide untukmu"
          : n
            ? `${n} ide yang bisa kamu uji`
            : "10 ide yang bisa kamu uji"}
      </h1>
      {(busy || n > 0) && (
        <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
          {busy
            ? "Kartu muncul satu per satu begitu selesai ditulis."
            : `Dibuat ${stamp}. Pilih satu, uji ke orang sungguhan selama 48 jam, baru hitung angkanya.`}
        </p>
      )}

      {busy && (
        <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-2xl p-4 mt-4.5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-[22px] h-[22px] rounded-full border-[3px] border-[var(--line2)] border-t-[var(--cobalt-t)] animate-spin shrink-0" />
            <div className="flex-1 min-w-[200px]">
              <b className="block">{progressTitle}</b>
              <div className="text-[13.5px] text-[var(--ink3)]">
                {progressSub}
              </div>
            </div>
            <button
              type="button"
              onClick={onStop}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--danger)] text-white font-bold text-[14px] cursor-pointer whitespace-nowrap"
            >
              Stop
            </button>
          </div>
          <div className="h-1.5 bg-[var(--line)] rounded-sm overflow-hidden mt-2.5">
            <div
              className="h-full bg-[var(--cobalt-t)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {(noticeError || (!busy && truncated)) && (
        <div className="bg-[var(--warnbg)] rounded-2xl p-4 mt-4.5 grid gap-2.5">
          {noticeError ? (
            <>
              <b>Daftar ide belum selesai.</b>
              <span>{noticeError}</span>
              <div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer whitespace-nowrap"
                >
                  Coba lagi
                </button>
              </div>
            </>
          ) : (
            <>
              <b>Jawaban terpotong.</b>
              <span>
                Berhenti di ide ke-{n}. Ide yang sudah muncul tetap bisa
                dipakai.
              </span>
            </>
          )}
        </div>
      )}

      {bestPick && pick && (
        <div className="bg-[var(--lemon)] text-[#0E1240] rounded-[22px] p-[clamp(18px,3vw,28px)] grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)_auto] gap-x-6 gap-y-3.5 items-center mt-5.5">
          <div className="font-display font-bold text-[clamp(44px,6vw,68px)] leading-none tracking-[-0.04em] tabular-nums">
            #{pad(bestPick.no)}
          </div>
          <div>
            <p className="text-[14px] font-extrabold mb-1">Mulai dari sini</p>
            <h2 className="text-[clamp(22px,2.6vw,28px)] leading-[1.15] mb-1.5">
              {bestPick.name}
            </h2>
            <p>{pick.why}</p>
            {pick.ladder && (
              <p className="mt-2 text-[15px]">
                <b>Naik kelas:</b> {pick.ladder}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectIdea(bestPick.no)}
            className="min-h-[46px] px-4.5 py-2.5 rounded-xl bg-[var(--cobalt)] text-white border-2 border-[#0E1240] shadow-[3px_3px_0_#0E1240] font-bold text-[15px] cursor-pointer hover:brightness-110 whitespace-nowrap"
          >
            Hitung angkanya →
          </button>
        </div>
      )}

      {n > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 mt-5.5 mb-3.5">
          <div
            className="inline-flex flex-wrap gap-1 bg-[var(--field)] rounded-xl p-1"
            role="group"
            aria-label="Jenis ide"
          >
            {(
              [
                ["all", "Semua", n],
                ["jasa", "Jasa", counts.jasa],
                ["produk", "Produk digital", counts.produk],
                ["aplikasi", "Aplikasi", counts.aplikasi],
              ] as const
            ).map(([k, label, count]) => (
              <button
                key={k}
                type="button"
                aria-pressed={filter === k}
                onClick={() => setFilter(k)}
                className={`min-h-[40px] px-3 py-2 rounded-[9px] font-bold text-[14px] cursor-pointer whitespace-nowrap tabular-nums transition-colors ${
                  filter === k
                    ? "bg-[var(--card)] text-[var(--ink)] shadow-[0_0_0_1.5px_var(--line2)]"
                    : "text-[var(--ink2)] hover:text-[var(--ink)]"
                }`}
              >
                {label} {count}
              </button>
            ))}
          </div>

          <span className="flex-1" />

          <div
            className="inline-flex flex-wrap gap-1 bg-[var(--field)] rounded-xl p-1"
            role="group"
            aria-label="Urutkan"
          >
            {(
              [
                ["score", "Skor tertinggi"],
                ["no", "Urutan AI"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={sort === k}
                onClick={() => setSort(k)}
                className={`min-h-[40px] px-3 py-2 rounded-[9px] font-bold text-[14px] cursor-pointer whitespace-nowrap transition-colors ${
                  sort === k
                    ? "bg-[var(--card)] text-[var(--ink)] shadow-[0_0_0_1.5px_var(--line2)]"
                    : "text-[var(--ink2)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {n > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((idea) => {
            const isBest = pick && Number(pick.no) === Number(idea.no);
            const sameUser =
              !idea.user ||
              idea.user.trim().toLowerCase() ===
                (idea.buyer || "").trim().toLowerCase();

            return (
              <article
                key={idea.no}
                className={`animate-rise bg-[var(--card)] rounded-[20px] p-4.5 flex flex-col gap-3 ${
                  isBest
                    ? "idea-best"
                    : "border-[1.5px] border-[var(--line2)]"
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-[20px] leading-none text-[var(--ink3)] tabular-nums">
                    #{pad(idea.no)}
                  </span>
                  <span
                    className={`text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] whitespace-nowrap ${
                      TAG_STYLE[idea.kind]
                    }`}
                  >
                    {TYPE_LABELS[idea.kind]}
                  </span>
                  {isBest && (
                    <span className="text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] whitespace-nowrap bg-[var(--ink)] text-[var(--bg)]">
                      Disarankan
                    </span>
                  )}
                  <span className="ml-auto font-display font-bold text-[21px] leading-none whitespace-nowrap tabular-nums">
                    {totalScore(idea)}
                    <small className="font-sans font-bold text-[12px] text-[var(--ink3)]">
                      /25
                    </small>
                  </span>
                </div>

                <h3 className="text-[18px] leading-[1.3] font-extrabold">
                  {idea.name}
                </h3>
                {idea.pitch && (
                  <p className="text-[var(--ink2)]">{idea.pitch}</p>
                )}

                <dl className="grid gap-1.5 text-[14.5px] m-0">
                  {sameUser ? (
                    idea.buyer && (
                      <div className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-2">
                        <dt className="text-[var(--ink3)] font-bold">Pembeli</dt>
                        <dd className="m-0">{idea.buyer}</dd>
                      </div>
                    )
                  ) : (
                    <>
                      {idea.user && (
                        <div className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-2">
                          <dt className="text-[var(--ink3)] font-bold">
                            Pengguna
                          </dt>
                          <dd className="m-0">{idea.user}</dd>
                        </div>
                      )}
                      {idea.buyer && (
                        <div className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-2">
                          <dt className="text-[var(--ink3)] font-bold">
                            Pembayar
                          </dt>
                          <dd className="m-0">{idea.buyer}</dd>
                        </div>
                      )}
                    </>
                  )}
                  {idea.price && (
                    <div className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-2">
                      <dt className="text-[var(--ink3)] font-bold">Harga</dt>
                      <dd className="m-0">{idea.price}</dd>
                    </div>
                  )}
                  <div className="grid grid-cols-[6.6em_minmax(0,1fr)] gap-2">
                    <dt className="text-[var(--ink3)] font-bold">Mulai dari</dt>
                    <dd className="m-0 flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
                          RING_DOT_BG[idea.firstRing]
                        }`}
                      />
                      <span>{RING_LABELS[idea.firstRing]}</span>
                    </dd>
                  </div>
                </dl>

                <div className="grid grid-cols-5 gap-2">
                  {SCORE_KEYS.map(([key, label]) => {
                    const val = c5(idea.scores?.[key]);
                    return (
                      <div key={key}>
                        <span className="block text-[12px] text-[var(--ink3)] font-bold">
                          {label}
                        </span>
                        <div
                          className="flex gap-0.5 mt-1"
                          role="img"
                          aria-label={`${label} ${val} dari 5`}
                        >
                          {[1, 2, 3, 4, 5].map((pip) => (
                            <span
                              key={pip}
                              className={`flex-1 h-1.5 rounded-[2px] ${
                                pip <= val
                                  ? "bg-[var(--cobalt-t)]"
                                  : "bg-[var(--line2)]"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <details className="border-t-[1.5px] border-dashed border-[var(--line2)] pt-2">
                  <summary className="cursor-pointer font-bold text-[14px] text-[var(--ink2)] py-1">
                    Detail ide
                  </summary>
                  <dl className="grid gap-1.5 text-[14.5px] mt-2">
                    {(
                      [
                        ["Keresahan", idea.problem],
                        ["Yang kamu kerjakan", idea.offer],
                        ["Kenapa kamu", idea.whyYou],
                        ["Modal", idea.cost],
                        ["Langkah pertama hari ini", idea.firstMove],
                      ] as const
                    ).map(([label, val]) =>
                      val ? (
                        <div key={label} className="grid gap-0.5">
                          <dt className="text-[var(--ink3)] font-bold">
                            {label}
                          </dt>
                          <dd className="m-0">{val}</dd>
                        </div>
                      ) : null
                    )}
                  </dl>
                </details>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onSelectIdea(idea.no)}
                  className="mt-auto min-h-[46px] px-4 py-2.5 rounded-xl bg-[var(--cobalt)] text-white font-bold text-[15px] cursor-pointer hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Pilih &amp; hitung angkanya →
                </button>
              </article>
            );
          })}
        </div>
      )}

      {!n && !busy && (
        <div className="bg-[var(--card)] border-2 border-dashed border-[var(--line2)] rounded-[20px] p-8 text-center grid gap-2.5 justify-items-center mt-5">
          <h2 className="text-[20px] leading-[1.2]">Belum ada ide</h2>
          <p className="text-[15px] text-[var(--ink2)]">
            Isi bekal dan keadaan sekitarmu, lalu klik Cari 10 ide.
          </p>
          <button
            type="button"
            onClick={() => onGoStep(1)}
            className="btn-go min-h-[46px] px-5 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer whitespace-nowrap"
          >
            Mulai isi bekal
          </button>
        </div>
      )}
    </section>
  );
}
