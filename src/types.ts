export type StepNumber = 1 | 2 | 3 | 4 | 5;
export type IdeaKind = "jasa" | "produk" | "aplikasi";
export type RingKind = "kontak" | "komunitas" | "follower";
export type FilterKind = "all" | IdeaKind;
export type SortKind = "score" | "no";

export interface FormState {
  skills: string;
  help: string;
  tools: string;
  learning: string;
  interest: string;
  annoy: string;
  complaints: string;
  notfound: string;
  buyer: string;
  buyerWhy: string;
  contacts: string;
  waGroups: string;
  fIg: string;
  fTt: string;
  fYt: string;
  fOther: string;
  circles: string[];
  circleNote: string;
  budget: string;
  hours: string;
  mix: string;
}

export interface IdeaScores {
  mendesak?: number;
  cocok?: number;
  dekat?: number;
  hemat?: number;
  cepat?: number;
}

export interface Idea {
  type?: string;
  no: number;
  name: string;
  kind: IdeaKind;
  pitch?: string;
  user?: string;
  buyer?: string;
  problem?: string;
  offer?: string;
  price?: string;
  priceNum?: number;
  costNum?: number | null;
  firstRing: RingKind;
  firstMove?: string;
  whyYou?: string;
  cost?: string;
  keyword?: string;
  scores?: IdeaScores;
}

export interface PickSummary {
  type?: string;
  no: number;
  why: string;
  ladder?: string;
}

export interface CalcEntry {
  market: string | number;
  price: string | number;
  cost: string | number;
  kw: string;
}

export interface FreedomState {
  jajan?: string;
  kuota?: string;
  transport?: string;
}

export interface KitPackage {
  name?: string;
  price?: string;
  priceNum?: number;
  includes?: string[];
}

export interface KitPerson {
  ring: RingKind;
  who: string;
  from: string;
  why: string;
  name: string;
  status: number;
}

export interface KitObjection {
  q: string;
  a: string;
}

export interface KitChat {
  presell?: string;
  referral?: string;
  followup?: string;
  listen?: string;
  offer?: string;
  close?: string;
  [key: string]: string | undefined;
}

export interface KitData {
  gaps?: string[];
  uvp?: string;
  headline?: string;
  angle?: string;
  subline?: string;
  guarantee?: string;
  packages?: KitPackage[];
  firstVersion?: string[];
  tools?: string[];
  people?: Array<{
    ring?: string;
    who?: string;
    from?: string;
    why?: string;
  }>;
  chat?: KitChat;
  objections?: KitObjection[];
  caption?: string;
  proof?: string;
  next?: string;
}

export interface Kit {
  id: string;
  idea: Idea;
  status: "running" | "done" | "error";
  data: KitData | null;
  people: KitPerson[];
  done: Record<number, boolean>;
  start: number | null;
  created: string;
  error?: string;
  passed?: boolean;
}

export interface AppState {
  form: FormState;
  ideas: Idea[];
  pick: PickSummary | null;
  stamp: string;
  sel: number | null;
  calc: Record<string, CalcEntry>;
  freedom: FreedomState;
  kits: Kit[];
  active: string | null;
}
