/* ── CCR API Response Types ────────────────────────────────────────── */

/** GET /api/v1/ccr-listings — one row per CBU */
export interface ICcrListingItem {
  cbu_id: number;
  cbu_code: string;
  material_description: string;
  brand: string;
  business_group: string;
  network_status: string;
  network_type: string | null;
  network_change_date: string | null;
  trigger: string | null;
  posting_status: string | null;
}

export interface ICcrListingMeta {
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ICcrListingsResponse {
  success: boolean;
  data: ICcrListingItem[];
  meta: ICcrListingMeta;
}

/** GET /api/v1/ccr-listings/{cbu_code} */
export interface ICcrCustomerChain {
  customer_chain_id: number;
  customer_chain_code: string;
  customer_chain_description: string;
}

export interface ICcrDetail {
  cbu_code: string;
  description: string;
  brand: string;
  business_group: string;
  network_status: string;
  basepack: string;
  basepack_status: string;
  mstn_cleared: boolean;
  pricing_active: boolean;
  customer_chains: ICcrCustomerChain[];
  sourcing_type: string;
}

export interface ICcrDetailResponse {
  success: boolean;
  data: ICcrDetail;
}

/** GET /api/v1/ccr-listings/depot-mapping */
export interface ICcrDepotMapping {
  id: number;
  customer_chain_code: string;
  cic: string | null;
  cic_description: string | null;
  channel: string;
  subchannel: string;
  customer_code: string;
  address_code: string;
  depot_code: string;
  depot_name: string;
  region: string;
  region_name: string;
  cluster: string;
  is_mapped: boolean;
  sourcing_depot_code: string | null;
  sourcing_depot_name: string | null;
}

export interface ICcrDepotMappingResponse {
  success: boolean;
  data: ICcrDepotMapping[];
}

/** POST /api/v1/ccr-listings/depot-mapping/export */
export interface ICcrExportRequest {
  filename?: string;
  data: Omit<ICcrDepotMapping, "id" | "depot_name" | "region" | "sourcing_depot_name">[];
}

/** POST /api/v1/ccr-listings/mapping */
export interface ICcrDepotMappingPayload {
  channel: string;
  mt_sub_channel: string;
  customer_code: string;
  customer_depot: string;
  sales_org: string | null;
  distribution_cluster: string;
  distribution_depot: string;
  invoicing_depot: string;
  pricing: string | null;
  mapping_status: string;
}

export interface ICcrSaveMappingRequest {
  cbu_id: string;
  customer_chain_id: string;
  cic_code: string;
  cic_description: string;
  sourcing_type: string;
  depot_mappings: ICcrDepotMappingPayload[];
}

export interface ICcrSaveMappingResponse {
  success: boolean;
  data: {
    mapping_master_id: number;
    cbu_id: string;
    customer_chain_id: string;
    depot_mappings_active: number;
    depot_mappings_deactivated: number;
    message: string;
  };
}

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
  cbu_id: number;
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
