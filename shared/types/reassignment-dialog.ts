/* ── Types ─────────────────────────────────────────────────────── */

import { PortalUser } from "@/lib/users-data";

export const REASSIGN_TRIGGER = {
  roleChange: "role-change",
  bgChange: "bg-change",
  deactivation: "deactivation",
} as const;

export type ReassignTrigger = (typeof REASSIGN_TRIGGER)[keyof typeof REASSIGN_TRIGGER];

export interface ReassignmentDialogProps {
  open: boolean;
  /** Cancel — closes dialog WITHOUT applying the pending user change */
  onCancel: () => void;
  /** Confirm with the map of entryId → new assignee name */
  onConfirm: (assignments: Record<string, string>) => void;
  affectedEntries: any;
  availablePlanners: PortalUser[];
  trigger: ReassignTrigger;
  userName: string;
  isPending?: boolean;
  /** BGs the user will keep as Network Planner — entries in these BGs are shown but NOT required for assignment */
  keepBgs?: string[];
}

/* ── Status colours ─────────────────────────────────────────────── */

export const STATUS_META: Record<string, { bg: string; text: string; dot: string }> = {
  Draft: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  Active: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  "Pricing Updated": { bg: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-500" },
  "Production Started": { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500" },
  "FTR Approved": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  "Stock Movement Initiated": { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
};
