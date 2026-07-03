/* ── CCR Module Types ──────────────────────────────────────────────── */

export type TriggerState = "none" | "first" | "second" | "third" | "fourth";
export type TriggerColor = "none" | "amber" | "red" | "blinking-red";
export type CcrGroup = "action-required" | "upcoming" | "completed";
export type CustomerCoverage = "National" | "Regional";
export type CustomerBehavior = "Listing" | "Non-Listing";
export type CcrExecutionType = "Auto" | "Semi-Auto" | "Manual";
export type MappingStatus =
  | "Mapped"
  | "Non-Mapped"
  | "Inactive"
  | "Stock Base Delisted"
  | "Delisted";
export type PricingStatus = "Available" | "Not Available" | "Partially Available";
export type SourcingType = "Centralized" | "Decentralized";

export type NetworkChangeType =
  | "CP Callout on FOP"
  | "Artwork Change"
  | "Artwork + Packaging Change"
  | "Grammage Change"
  | "Case Config Change"
  | "Formulation Change"
  | "Formulation + Artwork Change"
  | "Pricing Change <10%"
  | "Pricing Change >10%"
  | "Shelf Life Change";

/* ── Core CCR line item (one per Customer × CBU) ─────────────────── */

export interface CcrLineItem {
  id: string;
  cbu: string;
  predecessorCbu: string;
  basepack: string;
  basepakDescription: string;
  customerChain: string;
  customerCode: string;
  changeType: NetworkChangeType;
  customerCoverage: CustomerCoverage;
  customerBehavior: CustomerBehavior;
  triggerState: TriggerState;
  triggerColor: TriggerColor;
  group: CcrGroup;
  executionType: CcrExecutionType;
  /** Derived from CCR ruleset */
  newCicRequired: boolean;
  contentUpdateRequired: boolean;
  rundownRequired: boolean;
  successorDoh: number | null;
  predecessorDoh: number | null;
  assignedCse: string | null;
  slaBreached: boolean;
  slaAgingDays: number;
  createdAt: string;
  lastActionDate: string | null;
}

/* ── Mapping record (Master Maintenance / CCR execution output) ───── */

export interface MappingRecord {
  cbu: string;
  basepack: string;
  customerChain: string;
  customerCode: string;
  cic: string;
  salesOrg: string;
  channel: string;
  depot: string;
  status: MappingStatus;
  sourcingDepot: string | null;
  sourcingType: SourcingType;
  pricingStatus: PricingStatus;
}

/* ── Dashboard / workspace stats ─────────────────────────────────── */

export interface CcrStats {
  total: number;
  actionRequired: number;
  upcoming: number;
  completed: number;
  slaBreached: number;
}

/* ── Audit log entry ──────────────────────────────────────────────── */

export interface CcrAuditEntry {
  id: string;
  ccrId: string;
  eventType:
    | "trigger"
    | "ruleset-evaluated"
    | "cic-decision"
    | "approval"
    | "override"
    | "auto-ccr"
    | "escalation";
  description: string;
  userId: string;
  userName: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
}

/* ── Ruleset evaluation result ────────────────────────────────────── */

export interface CcrRulesetResult {
  newCicRequired: boolean;
  contentUpdateRequired: boolean;
  rundownRequired: boolean;
  executionType: CcrExecutionType;
  notes: string | null;
  overrideCount: number;
}

/* ── Depot DOH record for national customer gating ───────────────── */

export interface DepotDoh {
  plant: string;
  clot: number;           // contribution % (e.g. 32.00)
  predecessorDoh: number;
  successorDoh: number;
  inTop70Pct: boolean;
}
