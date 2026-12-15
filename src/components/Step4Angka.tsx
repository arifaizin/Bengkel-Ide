import { FREE_FIELDS, RESEARCH_HINT, TYPE_LABELS } from "../constants";
import type {
  AppState,
  CalcEntry,
  FreedomState,
  Idea,
  StepNumber,
} from "../types";
import {
  cntKit,
  estIdea,
  fmt,
  numsIdea,
  pad,
  reachCounts,
  rp,
  weekText,
} from "../utils/helpers";
import { researchMarketPrompt } from "../utils/prompts";

interface Step4AngkaProps {
  state: AppState;
  busy: boolean;
  onSelectIdea: (no: number) => void;
  onUpdateFreedom: (key: keyof FreedomState, value: string) => void;
  onUpdateCalc: (
    ideaName: string,
    key: keyof CalcEntry,
    value: string
  ) => void;
  onCopy: (text: string, msg: string) => void;
  onGoStep: (step: StepNumber) => void;
  onStartKit: (idea: Idea) => void;
}

const LEVERS = [
  [
    "1 · Harga / bundling",
    "Bisakah dijual sebagai satu paket yang nilainya lebih besar?",
  ],
  [
    "2 · Frekuensi",
    "Bisakah pembeli yang sama membeli lagi tiap minggu atau tiap bulan?",
  ],
  [
    "3 · Segmen pembeli",
    "Adakah pembeli lain yang lebih butuh dan lebih mampu membayar?",
  ],
] as const;

export function Step4Angka({
  state,
  busy,
  onSelectIdea,
  onUpdateFreedom,
  onUpdateCalc,
  onCopy,
  onGoStep,
  onStartKit,
}: Step4AngkaProps) {
  if (!state.ideas.length) {
    return (
      <section aria-labelledby="s4-title">
        <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
          Langkah 4 dari 5 · Angka
        </p>
        <h1
          id="s4-title"
          className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
        >
          Model bisnis 1 menit
        </h1>
        <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
          Sebelum menawarkan, cek dulu hitungannya. Cukup tiga tabel, bukan
          business plan 30 halaman.
        </p>
        <div className="bg-[var(--card)] border-2 border-dashed border-[var(--line2)] rounded-[20px] p-8 text-center grid gap-2.5 justify-items-center mt-5">
          <h2 className="text-[20px] leading-[1.2]">Belum ada ide</h2>
          <p className="text-[15px] text-[var(--ink2)]">
            Angka dihitung untuk satu ide. Cari 10 ide, lalu klik Pilih &amp;
            hitung angkanya.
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

  const idea =
    state.ideas.find((x) => Number(x.no) === Number(state.sel)) ||
    (state.pick &&
      state.ideas.find((x) => Number(x.no) === Number(state.pick?.no))) ||
    state.ideas[0];

  const est = estIdea(idea, state.kits);
  const calc = state.calc[idea.name] ?? {
    market: "",
    price: est.price || "",
    cost: est.cost === null ? "" : est.cost,
    kw: idea.keyword || "",
  };
  const n = numsIdea(idea, state);
  const r = reachCounts(state.form);
  const tk = state.kits.find(
    (x) => x.status === "done" && x.idea.name === idea.name
  );
  const tc = tk ? cntKit(tk) : null;
  const kw = String(calc.kw || idea.keyword || idea.name);
  const wk = weekText(n.need);

  const inputBase =
    "w-full min-h-[46px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2.5 text-[16px] outline-none transition-colors focus:border-[var(--cobalt-t)]";

  let verdictBg = "bg-[var(--field)]";
  let verdictTitle =
    "Iterasi 60 detik: mau angkanya berubah? Putar variabelnya, lalu ubah harga atau biaya di atas.";
  let showLevers = true;

  if (!n.price) {
    verdictTitle = "Isi estimasi harga di Tabel 1 untuk mulai menghitung.";
    showLevers = false;
  } else if (n.profit <= 0) {
    verdictBg = "bg-[var(--warnbg)]";
    verdictTitle =
      "Harga jual belum menutup biaya per unit. Coba putar salah satu variabel:";
  } else if (!n.free) {
    verdictTitle =
      "Isi Angka Kebebasan supaya target penjualannya terhitung.";
    showLevers = false;
  }

  const needHint = !n.free
    ? "Isi Angka Kebebasan dulu."
    : !n.price
      ? "Isi estimasi harga di Tabel 1."
      : n.profit <= 0
        ? "Profit per unit masih nol atau minus."
        : `${n.need} × ${rp(n.profit)} = ${rp(n.need * n.profit)}`;

  const moneyInput = (
    val: string | number,
    label: string,
    onChange: (v: string) => void
  ) => (
    <label className="flex items-center bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl pl-3 focus-within:border-[var(--cobalt-t)]">
      <span className="font-bold text-[var(--ink3)] text-[15px] whitespace-nowrap">
        Rp
      </span>
      <input
        type="number"
        min={0}
        step={1000}
        inputMode="numeric"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder="0"
        className="w-full min-h-[44px] bg-transparent border-0 outline-none px-3 py-2 text-right font-semibold tabular-nums text-[16px]"
      />
    </label>
  );

  return (
    <section aria-labelledby="s4-title">
      <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
        Langkah 4 dari 5 · Angka
      </p>
      <h1
        id="s4-title"
        className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
      >
        Model bisnis 1 menit
      </h1>
      <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
        Sebelum menawarkan, cek dulu hitungannya. Cukup tiga tabel, bukan
        business plan 30 halaman. Angkanya boleh kamu perbarui lagi setelah tahu
        harga yang benar-benar laku.
      </p>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="grid gap-1.5">
          <label htmlFor="selIdea" className="font-bold text-[15px]">
            Ide yang dihitung
          </label>
          <select
            id="selIdea"
            value={idea.no}
            onChange={(e) => onSelectIdea(Number(e.target.value))}
            className={`${inputBase} select-chevron cursor-pointer`}
          >
            {state.ideas.map((x) => {
              const tested = state.kits.some(
                (k) => k.status === "done" && k.idea.name === x.name
              );
              return (
                <option key={x.no} value={x.no}>
                  #{pad(x.no)} · {x.name}
                  {tested ? " · sudah diuji" : ""}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`text-[12.5px] font-extrabold px-2.5 py-1 rounded-[7px] whitespace-nowrap ${
              idea.kind === "jasa"
                ? "bg-[var(--coral)] text-[#0E1240]"
                : idea.kind === "produk"
                  ? "bg-[var(--cobalt)] text-white"
                  : "bg-[var(--lemon)] text-[#0E1240]"
            }`}
          >
            {TYPE_LABELS[idea.kind]}
          </span>
          <span className="text-[15px] text-[var(--ink2)]">{idea.pitch}</span>
        </div>

        <p className="text-[14px] bg-[var(--field)] rounded-xl px-3 py-2.5">
          {tc ? (
            <>
              Hasil uji 48 jam: <b>{tc.paid} dibayar</b> ·{" "}
              <b>{tc.book} booking</b> · {tc.sent} dikirim. Kalau harga yang
              laku berbeda, perbarui Tabel 1 dan 2.
            </>
          ) : (
            "Harga dan biaya di bawah masih perkiraan AI. Ubah sesuai kenyataan, dan perbarui lagi setelah kamu menawarkannya ke kandidat."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 mt-4.5">
        <section className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 content-start">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
              Rp
            </span>
            <h2 className="text-[20px] leading-[1.2]">Angka Kebebasan</h2>
            <p className="basis-full text-[var(--ink3)] text-[14.5px]">
              Berapa yang kamu butuhkan tiap bulan supaya tidak merepotkan orang
              tua? Angka ini jadi target profit di Tabel 3. Tulis sendiri,
              tersimpan di browser ini saja.
            </p>
          </div>

          <div className="grid">
            {FREE_FIELDS.map(([key, label]) => (
              <div
                key={key}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,180px)] gap-3 items-center py-2.5 border-b-[1.5px] border-[var(--line)]"
              >
                <span className="font-semibold text-[15px]">{label}</span>
                {moneyInput(state.freedom[key] ?? "", label, (val) =>
                  onUpdateFreedom(key, val)
                )}
              </div>
            ))}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center pt-3 border-t-2 border-[var(--ink)] mt-0.5">
              <span className="font-semibold text-[15px]">
                Angka Kebebasanmu / bulan
              </span>
              <b className="font-display font-bold text-[clamp(17px,2vw,20px)] text-right whitespace-nowrap tabular-nums">
                {rp(n.free)}
              </b>
            </div>
          </div>
        </section>

        <section className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 content-start">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
              1
            </span>
            <h2 className="text-[20px] leading-[1.2]">Tabel 1 · Peluang pasar</h2>
            <p className="basis-full text-[var(--ink3)] text-[14.5px]">
              Kira-kira berapa orang atau usaha seperti pembelimu di lingkungan
              dan kotamu?
            </p>
          </div>

          <div className="grid">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,180px)] gap-3 items-center py-2.5 border-b-[1.5px] border-[var(--line)]">
              <span className="font-semibold text-[15px]">
                Ukuran pasar
                <small className="block text-[var(--ink3)] font-medium text-[13px]">
                  orang atau usaha
                </small>
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={calc.market}
                onChange={(e) =>
                  onUpdateCalc(idea.name, "market", e.target.value)
                }
                aria-label="Ukuran pasar"
                placeholder="Contoh: 300"
                className={`${inputBase} tabular-nums text-right`}
              />
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,180px)] gap-3 items-center py-2.5 border-b-[1.5px] border-[var(--line)]">
              <span className="font-semibold text-[15px]">
                Estimasi harga
                <small className="block text-[var(--ink3)] font-medium text-[13px]">
                  per paket atau per unit
                </small>
              </span>
              {moneyInput(calc.price, "Estimasi harga", (val) =>
                onUpdateCalc(idea.name, "price", val)
              )}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center pt-3 border-t-2 border-[var(--ink)] mt-0.5">
              <span className="font-semibold text-[15px]">
                Potensi peluang pasar
              </span>
              <b className="font-display font-bold text-[clamp(17px,2vw,20px)] text-right whitespace-nowrap tabular-nums">
                {rp(n.pot)}
              </b>
            </div>
          </div>

          <p className="text-[14px] bg-[var(--field)] rounded-xl px-3 py-2.5">
            Pasar terdekatmu: <b>{fmt(r.c)} kontak</b> di HP dan{" "}
            <b>{fmt(r.g)} grup</b> aktif. Mulai dari sini sebelum pasar luas.
          </p>

          <div className="grid gap-1.5">
            <label htmlFor="kw" className="font-bold text-[15px]">
              Cek tren di Google Trends: apakah minatnya naik?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                id="kw"
                type="text"
                value={kw}
                onChange={(e) => onUpdateCalc(idea.name, "kw", e.target.value)}
                className={inputBase}
              />
              <a
                href={`https://trends.google.com/trends/explore?geo=ID&q=${encodeURIComponent(kw.trim() || idea.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2 rounded-xl border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] flex items-center justify-center hover:border-[var(--ink3)] whitespace-nowrap"
              >
                Buka Google Trends ↗
              </a>
            </div>
          </div>

          <div className="grid gap-2 border-[1.5px] border-dashed border-[var(--line2)] rounded-[14px] p-3.5 text-[14.5px]">
            <div>
              <b>Belum tahu ukuran pasarnya?</b> Minta AI meriset dengan mencari
              di internet, lalu isi angkanya di atas.
            </div>
            <span className="text-[13.5px] text-[var(--ink3)]">
              {RESEARCH_HINT}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onCopy(researchMarketPrompt(idea), "Prompt riset pasar disalin")
                }
                className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--cobalt)] text-white font-bold text-[14px] cursor-pointer hover:brightness-110 whitespace-nowrap"
              >
                Salin prompt riset pasar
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
        </section>

        <section className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 content-start">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
              2
            </span>
            <h2 className="text-[20px] leading-[1.2]">
              Tabel 2 · Profit bersih per unit
            </h2>
            <p className="basis-full text-[var(--ink3)] text-[14.5px]">
              Jangan terkecoh omzet. Hitung sisa uang yang benar-benar masuk
              kantong.
            </p>
          </div>

          <div className="grid">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center py-2.5 border-b-[1.5px] border-[var(--line)]">
              <span className="font-semibold text-[15px]">Harga jual</span>
              <span className="font-bold tabular-nums whitespace-nowrap">
                {rp(n.price)}
              </span>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,180px)] gap-3 items-center py-2.5 border-b-[1.5px] border-[var(--line)]">
              <span className="font-semibold text-[15px]">
                Biaya per unit
                <small className="block text-[var(--ink3)] font-medium text-[13px]">
                  bahan, kuota, ongkos, tools berbayar
                </small>
              </span>
              {moneyInput(calc.cost, "Biaya per unit", (val) =>
                onUpdateCalc(idea.name, "cost", val)
              )}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center pt-3 border-t-2 border-[var(--ink)] mt-0.5">
              <span className="font-semibold text-[15px]">
                Profit bersih / unit
              </span>
              <b className="font-display font-bold text-[clamp(17px,2vw,20px)] text-right whitespace-nowrap tabular-nums">
                {rp(n.profit)}
              </b>
            </div>
          </div>

          {n.price > 0 && n.profit > 0 && (
            <p className="text-[13.5px] text-[var(--ink3)] tabular-nums">
              {n.margin}% dari harga jual benar-benar masuk kantong.
            </p>
          )}
        </section>

        <section className="bg-[var(--band)] text-white rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 content-start">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
              3
            </span>
            <h2 className="text-[20px] leading-[1.2]">
              Tabel 3 · Target penjualan
            </h2>
          </div>

          <p className="text-[14.5px] bg-white/12 rounded-[10px] px-3 py-2">
            Angka Kebebasan ÷ Profit per unit = pembeli yang harus kamu kejar
          </p>

          <div>
            <span className="font-display font-bold text-[clamp(52px,8vw,80px)] leading-none tracking-[-0.04em] tabular-nums">
              {n.need ? fmt(n.need) : "–"}
            </span>{" "}
            <span className="text-[17px] font-bold">pembeli / bulan</span>
          </div>

          {wk && (
            <p>
              <span className="inline-block bg-[var(--lemon)] text-[#0E1240] font-extrabold rounded-[10px] px-3 py-1.5 text-[15px]">
                {wk}
              </span>
            </p>
          )}

          <p className="text-[13.5px] text-white/82 tabular-nums">{needHint}</p>
        </section>
      </div>

      <div
        className={`rounded-[20px] p-[clamp(16px,2.4vw,22px)] mt-4.5 grid gap-3 ${verdictBg}`}
      >
        <p className="font-display font-bold text-[clamp(19px,2.4vw,24px)] leading-[1.25]">
          {verdictTitle}
        </p>
        {showLevers && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {LEVERS.map(([title, desc]) => (
              <div
                key={title}
                className="bg-[var(--card)] text-[var(--ink)] border-[1.5px] border-[var(--line2)] rounded-[14px] px-3.5 py-3 text-[14.5px] grid gap-1 content-start"
              >
                <b>{title}</b>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 mt-5.5">
        <button
          type="button"
          onClick={() => onGoStep(3)}
          className="min-h-[46px] px-4.5 py-2.5 rounded-xl border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[15px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
        >
          ← Ganti ide
        </button>
        <span className="flex-1" />
        <button
          type="button"
          disabled={busy}
          onClick={() => onStartKit(idea)}
          className="btn-go min-h-[46px] px-4.5 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap w-full sm:w-auto"
        >
          {tk ? "Buka kit uji 48 jam →" : "Lanjut: Uji 48 jam →"}
        </button>
      </div>
    </section>
  );
}
