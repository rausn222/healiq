import { CcrGroup, NetworkChangeType, TriggerState } from "@shared/types/ccr";

/* ── Groups ───────────────────────────────────────────────────────── */

export const CCR_GROUPS: { value: CcrGroup; label: string }[] = [
  { value: "action-required", label: "Action Required" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

/* ── Trigger descriptions ─────────────────────────────────────────── */

export const TRIGGER_LABELS: Record<TriggerState, string> = {
  none: "No Trigger",
  first: "Production Started",
  second: "Post FTR Clearance",
  third: "Stock Movement Initiated",
  fourth: "Inventory Threshold Breached",
};

export const TRIGGER_INTIMATION: Record<TriggerState, string> = {
  none: "—",
  first: "1st Intimation",
  second: "2nd Intimation",
  third: "3rd Intimation",
  fourth: "4th Intimation",
};

/* ── Network change types ─────────────────────────────────────────── */

export const CCR_CHANGE_TYPES: NetworkChangeType[] = [
  "CP Callout on FOP",
  "Artwork Change",
  "Artwork + Packaging Change",
  "Grammage Change",
  "Case Config Change",
  "Formulation Change",
  "Formulation + Artwork Change",
  "Pricing Change <10%",
  "Pricing Change >10%",
  "Shelf Life Change",
];

/* ── Table columns ────────────────────────────────────────────────── */

export const CCR_TABLE_HEADERS = {
  basepack: "Basepack",
  successorCbu: "Successor CBU",
  predecessorCbu: "Predecessor CBU",
  customerChain: "Customer Chain",
  changeType: "Change Type",
  customerType: "Customer Type",
  trigger: "Trigger",
  doh: "DOH Status",
  executionType: "Execution",
  actions: "",
} as const;

/* ── Mapping table columns ────────────────────────────────────────── */

export const MAPPING_TABLE_HEADERS = {
  cbu: "CBU",
  basepack: "Basepack",
  customerChain: "Customer Chain",
  customerCode: "Customer Code",
  cic: "CIC",
  salesOrg: "Sales Org",
  channel: "Channel",
  depot: "Depot",
  status: "Status",
  sourcingDepot: "Sourcing Depot",
  sourcingType: "Sourcing Type",
  pricingStatus: "Pricing",
} as const;

/* ── DOH thresholds ───────────────────────────────────────────────── */

export const DOH_THRESHOLDS = {
  successorMin: 5,   // successor DOH must be > 5 for approval
  predecessorMax: 3, // predecessor DOH must be < 3 for approval
  nationalContributionPct: 70, // top N% contributing depots for national customers
  escalationDays: 3, // SLA escalation after 3 calendar days
} as const;

/* ── Workspace page strings ───────────────────────────────────────── */

export const CCR_PAGE_TITLE = "CCR Workspace";
export const CCR_PAGE_DESCRIPTION =
  "Customer Change Request — manage relaunch transitions, CIC decisions, and master maintenance";
export const MASTER_MAINTENANCE_TITLE = "Master Maintenance";
export const MASTER_MAINTENANCE_DESCRIPTION =
  "Create and manage CIC mappings for new launch CBUs across customer chains and depots";

/* ── Filter all option ────────────────────────────────────────────── */

export const CCR_ALL = "All";
