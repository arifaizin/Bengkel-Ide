import { SKILLS } from "../constants";
import type { FormState } from "../types";

interface Step1BekalProps {
  form: FormState;
  errors: Record<string, boolean>;
  resetConfirm: boolean;
  onChangeField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  onFillExample: () => void;
  onReset: () => void;
  onNext: () => void;
}

const parseParts = (v: string) =>
  String(v || "")
    .split(/,|\n|;/)
    .map((x) => x.trim())
    .filter(Boolean);

export function Step1Bekal({
  form,
  errors,
  resetConfirm,
  onChangeField,
  onFillExample,
  onReset,
  onNext,
}: Step1BekalProps) {
  const selectedSkills = parseParts(form.skills).map((x) => x.toLowerCase());

  const toggleSkill = (skill: string) => {
    const list = parseParts(form.skills);
    const idx = list.findIndex(
      (x) => x.toLowerCase() === skill.toLowerCase()
    );
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(skill);
    }
    onChangeField("skills", list.join(", "));
  };

  const inputBase =
    "w-full min-h-[46px] bg-[var(--field)] border-[1.5px] border-[var(--line2)] rounded-xl px-3 py-2.5 text-[16px] outline-none transition-colors focus:border-[var(--cobalt-t)]";

  return (
    <section aria-labelledby="step1-title">
      <p className="text-[14px] font-bold text-[var(--cobalt-t)] mb-2">
        Langkah 1 dari 5 · Bekal
      </p>
      <h1
        id="step1-title"
        className="text-[clamp(30px,4.4vw,46px)] leading-[1.06]"
      >
        Bisnis pertamamu sudah ada di tanganmu.
      </h1>
      <p className="text-[var(--ink2)] text-[17px] max-w-[62ch] mt-3">
        Mulai dari yang sudah bisa kamu kerjakan, bukan dari yang sedang tren.
        Jawab seadanya, tidak perlu sempurna. Bagian bertanda{" "}
        <span className="text-[var(--danger)] font-bold">*</span> wajib diisi.
      </p>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            1
          </span>
          <h2 className="text-[20px] leading-[1.2]">Keahlian</h2>
          <span className="text-[12.5px] font-extrabold text-[var(--cobalt-t)] border-[1.5px] border-current rounded-md px-2 py-0.5">
            IKIGAI
          </span>
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">
            Kamu tidak perlu jadi ahli. Cukup satu langkah di depan orang yang
            kamu bantu. Klik yang cocok atau tulis sendiri.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SKILLS.map((skill) => {
            const active = selectedSkills.includes(skill.toLowerCase());
            return (
              <button
                key={skill}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSkill(skill)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[14px] font-semibold border-[1.5px] cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[var(--cobalt)] border-[var(--cobalt)] text-white"
                    : "bg-[var(--card)] border-[var(--line2)] hover:border-[var(--ink3)]"
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="skills" className="font-bold text-[15px]">
            Apa saja yang sudah bisa kamu kerjakan?{" "}
            <span className="text-[var(--danger)]">*</span>
          </label>
          <textarea
            id="skills"
            value={form.skills}
            onChange={(e) => onChangeField("skills", e.target.value)}
            placeholder="Edit video pakai CapCut, servis motor ringan, bikin rumus di Google Sheets"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5] ${
              errors.skills ? "!border-[var(--danger)]" : ""
            }`}
          />
        </div>
      </div>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            2
          </span>
          <h2 className="text-[20px] leading-[1.2]">Bukti dari orang lain</h2>
          <p className="basis-full text-[var(--ink3)] text-[14.5px]">
            Kalau orang sudah sering minta tolong, artinya keahlianmu sudah
            dihargai sebelum kamu menjualnya.
          </p>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="help" className="font-bold text-[15px]">
            Biasanya orang minta tolong apa ke kamu?
          </label>
          <textarea
            id="help"
            value={form.help}
            onChange={(e) => onChangeField("help", e.target.value)}
            placeholder="Bikin poster acara, benerin laptop yang lemot, ngajarin matematika adik teman"
            className={`${inputBase} min-h-[90px] resize-y leading-[1.5]`}
          />
        </div>
      </div>

      <div className="bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[20px] p-[clamp(16px,2.4vw,24px)] grid gap-4 mt-4.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="font-display font-bold text-[13px] leading-none text-[#0E1240] bg-[var(--lemon)] rounded-lg px-2.5 py-1.5">
            3
          </span>
          <h2 className="text-[20px] leading-[1.2]">Minat dan alat</h2>
          <span className="text-[12.5px] font-extrabold text-[var(--cobalt-t)] border-[1.5px] border-current rounded-md px-2 py-0.5">
            IKIGAI
          </span>
        </div>

        <div className="grid gap-1.5">
          <label htmlFor="interest" className="font-bold text-[15px]">
            Topik yang bikin kamu betah ngobrol lama
          </label>
          <input
            id="interest"
            type="text"
            value={form.interest}
            onChange={(e) => onChangeField("interest", e.target.value)}
            placeholder="Otomotif, kuliner, game, keuangan, olahraga"
            className={inputBase}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="grid gap-1.5">
            <label htmlFor="tools" className="font-bold text-[15px]">
              Alat yang bisa kamu pakai
            </label>
            <input
              id="tools"
              type="text"
              value={form.tools}
              onChange={(e) => onChangeField("tools", e.target.value)}
              placeholder="HP, laptop, motor, kunci set, printer"
              className={inputBase}
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="learning" className="font-bold text-[15px]">
              Lagi belajar apa?
            </label>
            <input
              id="learning"
              type="text"
              value={form.learning}
              onChange={(e) => onChangeField("learning", e.target.value)}
              placeholder="Vibe coding, fotografi, desain UI"
              className={inputBase}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 mt-5.5">
        <button
          type="button"
          onClick={onFillExample}
          className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-[var(--line2)] bg-[var(--card)] font-bold text-[14px] cursor-pointer hover:border-[var(--ink3)] whitespace-nowrap"
        >
          Isi contoh
        </button>
        <button
          type="button"
          onClick={onReset}
          className="min-h-[40px] px-3.5 py-2 rounded-[10px] border-[1.5px] border-transparent bg-transparent text-[var(--ink2)] font-bold text-[14px] cursor-pointer hover:text-[var(--ink)] whitespace-nowrap"
        >
          {resetConfirm ? "Klik lagi untuk kosongkan" : "Kosongkan"}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={onNext}
          className="min-h-[46px] px-4.5 py-2.5 rounded-xl bg-[var(--cobalt)] text-white border-[1.5px] border-[var(--cobalt)] font-bold text-[15px] cursor-pointer hover:brightness-110 whitespace-nowrap w-full sm:w-auto"
        >
          Lanjut ke Sekitar →
        </button>
      </div>
    </section>
  );
}
