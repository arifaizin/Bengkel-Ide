import {
  BUDGET_OPTIONS,
  HOURS_OPTIONS,
  SCORE_KEYS,
  STORAGE_KEY,
} from "../constants";
import type {
  AppState,
  FormState,
  FreedomState,
  Idea,
  IdeaKind,
  Kit,
  RingKind,
} from "../types";

export const num = (v: unknown): number => {
  const n = parseInt(String(v ?? "").replace(/[^\d]/g, ""), 10);
  return Number.isNaN(n) ? 0 : n;
};

export const fmt = (n: number | undefined | null): string =>
  Number(n || 0).toLocaleString("id-ID");

export const rp = (n: number | undefined | null): string => "Rp" + fmt(n);

export const pad = (n: number | string): string => String(n).padStart(2, "0");

export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const nowStr = (): string =>
  new Date().toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const slug = (s: string): string =>
  String(s || "kit")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "kit";

export const kindOf = (k: unknown): IdeaKind => {
  const s = String(k || "").toLowerCase();
  if (s.startsWith("apl") || s.includes("app") || s.includes("tool")) {
    return "aplikasi";
  }
  if (s.startsWith("prod") || s.includes("digital")) {
    return "produk";
  }
  return "jasa";
};

export const ringOf = (r: unknown): RingKind => {
  const s = String(r || "").toLowerCase();
  if (s.startsWith("fol")) return "follower";
  if (s.startsWith("kom")) return "komunitas";
  return "kontak";
};

export const c5 = (n: unknown): number =>
  Math.max(0, Math.min(5, Math.round(Number(n) || 0)));

export const totalScore = (i: Idea): number =>
  SCORE_KEYS.reduce((s, [k]) => s + c5(i.scores?.[k]), 0);

export function parseLine(l: string): Record<string, unknown> | null {
  const cleaned = String(l || "")
    .trim()
    .replace(/^```(?:json)?/, "")
    .replace(/```$/, "")
    .replace(/,$/, "")
    .trim();
  if (!cleaned.startsWith("{")) return null;
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function parseLoose(t: string): Record<string, unknown> | null {
  let s = String(t || "").trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) s = fenced[1].trim();
  try {
    return JSON.parse(s) as Record<string, unknown>;
  } catch {
    // try extracting outermost JSON object
  }
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a >= 0 && b > a) {
    try {
      return JSON.parse(s.slice(a, b + 1)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
  return null;
}

export const blankForm = (): FormState => ({
  skills: "",
  help: "",
  tools: "",
  learning: "",
  interest: "",
  annoy: "",
  complaints: "",
  notfound: "",
  buyer: "",
  buyerWhy: "",
  contacts: "",
  waGroups: "",
  fIg: "",
  fTt: "",
  fYt: "",
  fOther: "",
  circles: [],
  circleNote: "",
  budget: BUDGET_OPTIONS[0],
  hours: HOURS_OPTIONS[1],
  mix: "campur",
});

export const blankState = (): AppState => ({
  form: blankForm(),
  ideas: [],
  pick: null,
  stamp: "",
  sel: null,
  calc: {},
  freedom: {},
  kits: [],
  active: null,
});

export function normalizeState(raw: unknown): AppState {
  const base = blankState();
  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Partial<AppState>;
  const form = {
    ...blankForm(),
    ...(obj.form && typeof obj.form === "object" ? obj.form : {}),
  };
  if (!Array.isArray(form.circles)) form.circles = [];
  const freedom: FreedomState =
    obj.freedom && typeof obj.freedom === "object" ? { ...obj.freedom } : {};

  return {
    form,
    ideas: Array.isArray(obj.ideas)
      ? obj.ideas.filter((i) => i && i.name).map((i, idx) => ({
          ...i,
          no: Number(i.no) || idx + 1,
          kind: kindOf(i.kind),
          firstRing: ringOf(i.firstRing),
        }))
      : [],
    pick: obj.pick && typeof obj.pick === "object" ? obj.pick : null,
    stamp: typeof obj.stamp === "string" ? obj.stamp : "",
    sel: typeof obj.sel === "number" ? obj.sel : null,
    calc: obj.calc && typeof obj.calc === "object" ? obj.calc : {},
    freedom,
    kits: Array.isArray(obj.kits)
      ? obj.kits.filter((k) => k && k.id && k.idea && k.status !== "running")
      : [],
    active: typeof obj.active === "string" ? obj.active : null,
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeState(raw ? JSON.parse(raw) : null);
  } catch {
    return blankState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

export function cntKit(k: Kit) {
  const P = Array.isArray(k.people) ? k.people : [];
  const st = (p: { status?: number }) => Number(p.status) || 0;
  return {
    sent: P.filter((p) => st(p) >= 1).length,
    book: P.filter((p) => st(p) === 2).length,
    paid: P.filter((p) => st(p) === 3).length,
    todo: P.filter((p) => st(p) === 0).length,
  };
}

export function passedKit(k: Kit): boolean {
  const c = cntKit(k);
  return c.paid >= 1 || c.book + c.paid >= 3;
}

export function reachCounts(form: FormState) {
  return {
    c: num(form.contacts),
    g: num(form.waGroups),
    k: Array.isArray(form.circles) ? form.circles.length : 0,
    f: num(form.fIg) + num(form.fTt) + num(form.fYt) + num(form.fOther),
  };
}

export function estIdea(idea: Idea, kits: Kit[]) {
  const kit = kits.find(
    (x) => x.status === "done" && x.idea.name === idea.name
  );
  const p0 = kit?.data?.packages?.[0];
  const price = (p0 && (num(p0.priceNum) || num(p0.price))) || num(idea.priceNum);
  const hasCost = !(
    idea.costNum === undefined ||
    idea.costNum === null ||
    String(idea.costNum) === ""
  );
  return { price, cost: hasCost ? num(idea.costNum) : null };
}

export function freeTotal(freedom: FreedomState): number {
  return num(freedom.jajan) + num(freedom.kuota) + num(freedom.transport);
}

export function numsIdea(idea: Idea, state: AppState) {
  const c = state.calc[idea.name];
  const e = estIdea(idea, state.kits);
  const price = c ? num(c.price) : e.price;
  const cost = c ? num(c.cost) : e.cost ?? 0;
  const market = c ? num(c.market) : 0;
  const free = freeTotal(state.freedom);
  const profit = price - cost;
  return {
    price,
    cost,
    market,
    free,
    profit,
    pot: market * price,
    margin: price ? Math.round((profit / price) * 100) : 0,
    need: free > 0 && profit > 0 ? Math.ceil(free / profit) : 0,
  };
}

export function weekText(need: number): string {
  if (!need) return "";
  const w = need / 4.33;
  if (w < 1) return "kurang dari 1 per minggu";
  const lo = Math.floor(w);
  const hi = Math.ceil(w);
  return (lo === hi ? "sekitar " + lo : "sekitar " + lo + "–" + hi) + " per minggu";
}
