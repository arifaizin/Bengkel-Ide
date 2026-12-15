import type { FormState } from "../types";
import { fmt, reachCounts } from "../utils/helpers";

interface ZoneRingsProps {
  form: FormState;
  busy: boolean;
  onGenerate: () => void;
}

function buildRingDots(
  rad: number,
  n: number,
  max: number,
  dr: number
): Array<{ cx: string; cy: string; r: number }> {
  const cnt = Math.min(max, n);
  const dots: Array<{ cx: string; cy: string; r: number }> = [];
  for (let i = 0; i < cnt; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / cnt + rad / 90;
    dots.push({
      cx: (160 + rad * Math.cos(a)).toFixed(1),
      cy: (160 + rad * Math.sin(a)).toFixed(1),
      r: dr,
    });
  }
  return dots;
}

export function ZoneRings({ form, busy, onGenerate }: ZoneRingsProps) {
  const r = reachCounts(form);
  const dc = r.c ? Math.max(3, Math.round(Math.log10(r.c + 1) * 7)) : 0;
  const dg = r.g + r.k ? Math.min(26, (r.g + r.k) * 2) : 0;
  const df = r.f ? Math.max(3, Math.round(Math.log10(r.f + 1) * 8)) : 0;

  const d3 = buildRingDots(136, df, 34, 5);
  const d2 = buildRingDots(100, dg, 26, 6);
  const d1 = buildRingDots(64, dc, 18, 6.5);

  let insight: string;
  if (!r.c && !r.g && !r.k && !r.f) {
    insight =
      "Isi jumlah kontak, grup, dan follower di langkah 2. Cincinnya akan terisi.";
  } else if (!r.c && !r.g && !r.k) {
    insight =
      "Follower saja jarang cukup untuk pembeli pertama. Tambahkan kontak dan komunitasmu.";
  } else if (r.f < 1000) {
    insight =
      "Pembeli pertamamu kemungkinan besar datang lewat chat langsung dan grup, bukan konten viral. Ide akan diarahkan ke sana.";
  } else {
    insight =
      "Follower-mu cukup untuk uji lewat konten, tapi chat langsung ke lingkar 1 dan 2 tetap jalur tercepat.";
  }

  const hasSkill = Boolean(form.skills.trim());
  const hasLove = Boolean(form.interest.trim());
  const hasProb = Boolean(form.complaints.trim());
  const hasBuyer = Boolean(form.buyer.trim());
  const hasReach = r.c + r.g + r.k + r.f > 0;

  const checks: Array<[string, boolean]> = [
    ["Keahlian", hasSkill],
    ["Minat", hasLove],
    ["Kebutuhan (keresahan)", hasProb],
    ["Nilai ekonomi (siapa membayar)", hasBuyer],
    ["Zone of influence", hasReach],
  ];

  return (
    <aside
      aria-labelledby="ringTitle"
      className="lg:sticky lg:top-24 bg-[var(--card)] border-[1.5px] border-[var(--line2)] rounded-[22px] p-5 grid gap-3.5"
    >
      <div>
        <h2 id="ringTitle" className="text-[20px] leading-[1.2]">
          Zone of influence-mu
        </h2>
        <p className="text-[14px] text-[var(--ink3)] mt-1">
          Makin dekat ke tengah, makin mudah mereka percaya dan membayar.
        </p>
      </div>

      <svg
        className="w-full max-w-[290px] aspect-square mx-auto block"
        viewBox="0 0 320 320"
        role="img"
        aria-label={`Zone of influence: ${r.c} kontak di HP, ${r.g} grup WhatsApp dan ${r.k} lingkaran, ${r.f} follower`}
      >
        <circle
          cx="160"
          cy="160"
          r="136"
          fill="none"
          stroke="var(--ringband)"
          strokeWidth="30"
        />
        <circle
          cx="160"
          cy="160"
          r="100"
          fill="none"
          stroke="var(--ringband)"
          strokeWidth="30"
        />
        <circle
          cx="160"
          cy="160"
          r="64"
          fill="none"
          stroke="var(--ringband)"
          strokeWidth="30"
        />
        {d3.map((d, idx) => (
          <circle
            key={`d3-${idx}`}
            cx={d.cx}
            cy={d.cy}
            r={d.r}
            fill="var(--lemon)"
            stroke="var(--ink)"
            strokeWidth="1.2"
          />
        ))}
        {d2.map((d, idx) => (
          <circle
            key={`d2-${idx}`}
            cx={d.cx}
            cy={d.cy}
            r={d.r}
            fill="var(--cobalt-t)"
          />
        ))}
        {d1.map((d, idx) => (
          <circle
            key={`d1-${idx}`}
            cx={d.cx}
            cy={d.cy}
            r={d.r}
            fill="var(--coral)"
          />
        ))}
        <circle cx="160" cy="160" r="38" fill="var(--cobalt)" />
        <text
          x="160"
          y="165.5"
          textAnchor="middle"
          fill="#ffffff"
          className="font-display font-bold text-[15px]"
        >
          Kamu
        </text>
      </svg>

      <ul className="list-none m-0 p-0 grid gap-2.5">
        <li className="grid grid-cols-[14px_minmax(0,1fr)_auto] gap-2.5 items-center text-[14.5px]">
          <span
            aria-hidden="true"
            className="inline-block w-3.5 h-3.5 rounded-full bg-[var(--coral)]"
          />
          <span>Lingkar 1 · kenal langsung</span>
          <b className="tabular-nums whitespace-nowrap">{fmt(r.c)} kontak</b>
        </li>
        <li className="grid grid-cols-[14px_minmax(0,1fr)_auto] gap-2.5 items-center text-[14.5px]">
          <span
            aria-hidden="true"
            className="inline-block w-3.5 h-3.5 rounded-full bg-[var(--cobalt-t)]"
          />
          <span>Lingkar 2 · komunitas</span>
          <b className="tabular-nums whitespace-nowrap">
            {fmt(r.g)} grup · {r.k} lingkaran
          </b>
        </li>
        <li className="grid grid-cols-[14px_minmax(0,1fr)_auto] gap-2.5 items-center text-[14.5px]">
          <span
            aria-hidden="true"
            className="inline-block w-3.5 h-3.5 rounded-full bg-[var(--lemon)] border border-[var(--ink)]"
          />
          <span>Lingkar 3 · follower</span>
          <b className="tabular-nums whitespace-nowrap">{fmt(r.f)}</b>
        </li>
      </ul>

      <p className="text-[14px] bg-[var(--field)] rounded-xl px-3 py-2.5">
        {insight}
      </p>

      <div
        aria-label="Kesiapan"
        className="grid gap-1.5 border-t-[1.5px] border-dashed border-[var(--line2)] pt-3"
      >
        <b className="text-[13.5px] text-[var(--ink2)]">Bahan untuk AI</b>
        {checks.map(([label, ok]) => (
          <span
            key={label}
            className={`text-[14px] flex items-center gap-2 ${
              ok ? "text-[var(--ink)] font-medium" : "text-[var(--ink3)]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-3 h-3 rounded-full shrink-0 border-2 ${
                ok
                  ? "bg-[var(--ok)] border-[var(--ok)]"
                  : "border-[var(--line2)]"
              }`}
            />
            {label}
          </span>
        ))}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={onGenerate}
        className="btn-go min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
      >
        Cari 10 ide
      </button>
      <p className="text-[13.5px] text-[var(--ink3)]">
        Langsung aktif dengan AI bengkel. Ide pertama biasanya muncul dalam 10–30
        detik.
      </p>
    </aside>
  );
}
