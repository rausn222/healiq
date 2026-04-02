export type BgApiInput = {
  business_group: string;
  draft: number;
  active: number;
  price_circular_updated: number;
  production_started: number;
  ftr_approved: number;
  stock_movement_initiated: number;
  nw_complete: number;
  total: number;
};

export type StatusMeta = {
  bar: string;
  dot: string;
  card: string;
  label: string;
  text: string;
};

export const STATUS_META: Record<string, StatusMeta> = {
  "Draft": { bar: "bg-slate-400", dot: "bg-slate-400", card: "border-l-slate-400   bg-slate-50/60", label: "Draft", text: "text-slate-700" },
  "Active": { bar: "bg-green-500", dot: "bg-green-500", card: "border-l-green-500   bg-green-50/60", label: "Active", text: "text-green-700" },
  "Pricing Updated": { bar: "bg-blue-500", dot: "bg-blue-500", card: "border-l-blue-500    bg-blue-50/60", label: "Pricing Updated", text: "text-blue-700" },
  "Production Started": { bar: "bg-amber-500", dot: "bg-amber-500", card: "border-l-amber-500   bg-amber-50/60", label: "Prod. Started", text: "text-amber-700" },
  "FTR Approved": { bar: "bg-cyan-500", dot: "bg-cyan-500", card: "border-l-cyan-500    bg-cyan-50/60", label: "FTR Approved", text: "text-cyan-700" },
  "Stock Movement Initiated": { bar: "bg-violet-500", dot: "bg-violet-500", card: "border-l-violet-500  bg-violet-50/60", label: "Stock Mvmt.", text: "text-violet-700" },
  "Network transition complete": { bar: "bg-emerald-500", dot: "bg-emerald-500", card: "border-l-emerald-500 bg-emerald-50/60", label: "NW Complete", text: "text-emerald-700" },
};

export const DEFAULT_META: StatusMeta = { bar: "bg-muted", dot: "bg-muted", card: "border-l-border bg-muted/20", label: "—", text: "text-muted-foreground" };
