import {
  BUDGET_OPTIONS,
  CIRCLES,
  HOURS_OPTIONS,
  MIX_OPTIONS,
} from "../constants";
import type { FormState } from "../types";

interface Step2SekitarProps {
  form: FormState;
  errors: Record<string, boolean>;
  busy: boolean;
  onChangeField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  onBack: () => void;
  onGenerate: () => void;
}

export function Step2Sekitar({
  form,
  errors,
  busy,
  onChangeField,
  onBack,
  onGenerate,
}: Step2SekitarProps) {
  const toggleCircle = (circle: string) => {
    const next = form.circles.includes(circle)
      ? form.circles.filter((c) => c !== circle)
      : [...form.circles, circle];
    onChangeField("circles", next);
  };

  const inputBase =
    "w-full min-h-[46px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2.5 text-[16px] outline-none transition-colors focus:border-[var(--cobalt-t)]";

  return (
    <section aria-labelledby="step2-title">
      <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
        Langkah 2 dari 5 · Sekitar
      </p>
      <h1
        id="step2-title"
        className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
      >
        Siapa yang butuh, dan seberapa dekat mereka?
      </h1>
      <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
        Jangan cari produk, cari keresahan. Masalah nyata di sekitarmu ditambah
        orang yang sudah kenal kamu adalah jalan paling cepat ke pembeli
        pertama.
      </p>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            1
          </span>
          <h2 className="text-[20px] leading-[1.2]">Keresahan di sekitarmu</h2>
          <span className="text-[12.5px] font-extrabold text-[var(--cobalt-t)] border-[1.5px] border-current rounded-md px-2 py-0.5">
            IKIGAI · kebutuhan
          </span>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="annoy" className="font-bold text-[15px]">
            Apa yang bikin kamu jengkel minggu ini?
          </label>
          <textarea
            id="annoy"
            value={form.annoy}
            onChange={(e) => onChangeField("annoy", e.target.value)}
            placeholder="Hal kecil juga boleh. Masalah yang kamu alami sendiri sering dialami orang lain."
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="complaints" className="font-bold text-[15px]">
            Keluhan apa yang paling sering kamu dengar dari orang sekitar?{" "}
            <span className="text-[var(--danger)]">*</span>
          </label>
          <textarea
            id="complaints"
            value={form.complaints}
            onChange={(e) => onChangeField("complaints", e.target.value)}
            placeholder="Tetangga yang jualan kue fotonya gelap; teman susah bagi tugas kelompok; om repot mencatat stok bengkel"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5] ${
              errors.complaints ? "!border-[var(--danger)]" : ""
            }`}
          />
          <span className="text-[13.5px] text-[var(--ink3)]">
            Tulis 2–5 keluhan. Dari keluarga, teman, tetangga, atau usaha kecil
            dekat rumah.
          </span>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="notfound" className="font-bold text-[15px]">
            Apa yang pernah kamu atau orang sekitar cari, tapi tidak ketemu atau
            kemahalan?
          </label>
          <textarea
            id="notfound"
            value={form.notfound}
            onChange={(e) => onChangeField("notfound", e.target.value)}
            placeholder="Template laporan kas yang sederhana, jasa servis yang mau datang ke rumah"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>
      </div>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            2
          </span>
          <h2 className="text-[20px] leading-[1.2]">Siapa yang membayar?</h2>
          <span className="text-[12.5px] font-extrabold text-[var(--cobalt-t)] border-[1.5px] border-current rounded-md px-2 py-0.5">
            IKIGAI · nilai ekonomi
          </span>
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">
            Yang memakai (user) bisa berbeda dengan yang membayar (customer).
            Contoh les privat: yang belajar siswanya, yang bayar orang tuanya.
          </p>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="buyer" className="font-bold text-[15px]">
            Siapa yang paling mungkin bayar ke kamu duluan?{" "}
            <span className="text-[var(--danger)]">*</span>
          </label>
          <textarea
            id="buyer"
            value={form.buyer}
            onChange={(e) => onChangeField("buyer", e.target.value)}
            placeholder="Pemilik warung dekat rumah, panitia acara, orang tua yang anaknya butuh les"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5] ${
              errors.buyer ? "!border-[var(--danger)]" : ""
            }`}
          />
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="buyerWhy" className="font-bold text-[15px]">
            Kenapa mereka mau bayar, bukan mengerjakan sendiri?
          </label>
          <textarea
            id="buyerWhy"
            value={form.buyerWhy}
            onChange={(e) => onChangeField("buyerWhy", e.target.value)}
            placeholder="Tidak sempat, tidak bisa, takut hasilnya jelek, butuh cepat"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>
      </div>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            3
          </span>
          <h2 className="text-[20px] leading-[1.2]">Zone of influence</h2>
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">
            Jangan langsung cari pembeli asing. Mulai dari jaringan yang sudah
            kamu punya. Angka kira-kira sudah cukup.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="grid gap-1.5 content-start">
            <label htmlFor="contacts" className="font-bold text-[15px]">
              Jumlah kontak di HP-mu
            </label>
            <input
              id="contacts"
              type="number"
              min={0}
              inputMode="numeric"
              value={form.contacts}
              onChange={(e) => onChangeField("contacts", e.target.value)}
              placeholder="Contoh: 350"
              className={`${inputBase} tabular-nums`}
            />
            <span className="text-[13.5px] text-[var(--ink3)]">
              Buka aplikasi Kontak, jumlahnya biasanya tertulis di atas atau
              bawah daftar.
            </span>
          </div>

          <div className="grid gap-1.5 content-start">
            <label htmlFor="waGroups" className="font-bold text-[15px]">
              Grup WhatsApp yang aktif kamu ikuti
            </label>
            <input
              id="waGroups"
              type="number"
              min={0}
              inputMode="numeric"
              value={form.waGroups}
              onChange={(e) => onChangeField("waGroups", e.target.value)}
              placeholder="Contoh: 8"
              className={`${inputBase} tabular-nums`}
            />
            <span className="text-[13.5px] text-[var(--ink3)]">
              Hitung grup yang masih ramai, bukan semua grup.
            </span>
          </div>
        </div>

        <div className="grid gap-1.5">
          <span className="font-bold text-[15px]">Follower media sosial</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                ["fIg", "Instagram"],
                ["fTt", "TikTok"],
                ["fYt", "YouTube"],
                ["fOther", "Lainnya"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="grid gap-1">
                <label
                  htmlFor={key}
                  className="text-[13.5px] font-bold text-[var(--ink2)]"
                >
                  {label}
                </label>
                <input
                  id={key}
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={form[key]}
                  onChange={(e) => onChangeField(key, e.target.value)}
                  placeholder="0"
                  className={`${inputBase} tabular-nums`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-2">
          <span id="circleLbl" className="font-bold text-[15px]">
            Lingkaran yang kamu ikuti
          </span>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-labelledby="circleLbl"
          >
            {CIRCLES.map((c) => {
              const active = form.circles.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCircle(c)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[14px] font-semibold border-[1.5px] cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[var(--cobalt)] border-[var(--cobalt)] text-white"
                      : "bg-[var(--card)] border-[var(--line2)] hover:border-[var(--ink3)]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="circleNote" className="font-bold text-[15px]">
            Siapa 3 kelompok orang yang paling mudah kamu hubungi dan paling
            ingin kamu bantu?
          </label>
          <textarea
            id="circleNote"
            value={form.circleNote}
            onChange={(e) => onChangeField("circleNote", e.target.value)}
            placeholder="Grup RT 80 orang, banyak yang jualan dari rumah; klub futsal 20 orang; ibu punya katering dengan 50-an pelanggan tetap"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>
      </div>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            4
          </span>
          <h2 className="text-[20px] leading-[1.2]">Batasanmu</h2>
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">
            Target uang dihitung di langkah Angka, setelah kamu memilih ide.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="grid gap-1.5">
            <label htmlFor="budget" className="font-bold text-[15px]">
              Modal yang siap kamu keluarkan
            </label>
            <select
              id="budget"
              value={form.budget}
              onChange={(e) => onChangeField("budget", e.target.value)}
              className={`${inputBase} select-chevron cursor-pointer`}
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="hours" className="font-bold text-[15px]">
              Waktu per minggu
            </label>
            <select
              id="hours"
              value={form.hours}
              onChange={(e) => onChangeField("hours", e.target.value)}
              className={`${inputBase} select-chevron cursor-pointer`}
            >
              {HOURS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="mix" className="font-bold text-[15px]">
            Jenis ide yang kamu mau
          </label>
          <select
            id="mix"
            value={form.mix}
            onChange={(e) => onChangeField("mix", e.target.value)}
            className={`${inputBase} select-chevron cursor-pointer`}
          >
            {MIX_OPTIONS.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 mt-5.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[46px] px-4.5 py-2.5 rounded-xl border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[15px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
        >
          ← Bekal
        </button>
        <span className="flex-1" />
        <button
          type="button"
          disabled={busy}
          onClick={onGenerate}
          className="btn-go min-h-[46px] px-4.5 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap w-full sm:w-auto"
        >
          Cari 10 ide
        </button>
      </div>
    </section>
  );
}
