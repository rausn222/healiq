import { Category } from "@/../shared/types/notification";
import { Bell, BookOpen, Boxes, Info, Layers, Mail, MapPin, Network, Package, Ruler, Settings, Tag, UserCheck, ReceiptText, GitCompareArrows } from "lucide-react";
import { IFinanceInput, IFinanceFieldConfig } from "@/../shared/types/finance-inputs";

export const API_BASE_ENV = import.meta.env.VITE_API_BASE_ENV;

// Network Change Type mapping: code -> name
export const NETWORK_CHANGE_TYPE_NAMES: Record<string, string> = {
  "CP_VALUE": "Consumer Promotion (Value)",
  "CP_VOLUME": "Consumer Promotion (Volume)",
  "RL_ART_PKG": "Relaunch – Artwork and Packaging Change",
  "RL_ART_FORM": "Relaunch – Artwork and Formulation Change",
  "RL_PKG_FORM": "Relaunch – Packaging and Formulation Change",
  "RL_ART": "Relaunch – Artwork Change",
  "RL_FORM": "Relaunch – Formulation Change",
  "RL_PKG": "Relaunch – Packaging Change",
  "RL_PRICE": "Relaunch – Pricing Change",
  "NEW_LAUNCH": "New Launch",
  "RTD": "RTD",
  "SAMPLING": "Sampling",
  "TRANSIT": "Transit",
  "TRIAL": "Trial",
  "DELISTING": "Delisting",
  "OTHERS": "Others",
};

// Helper function to get name from code
export function getNetworkChangeTypeName(code: string | null | undefined): string {
  if (!code) return "-";
  return NETWORK_CHANGE_TYPE_NAMES[code] || code;
}

export function createMasterQuery<T>(
  url: string,
  transformFn: (data: any) => T
) {
  return {
    queryKey: [url],
    queryFn: async () => {
      const token = localStorage.getItem("id_token");
      const res = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      const json = await res.json();
      return transformFn(json.data);
    },
    staleTime: Infinity,
  };
}


export const TAB_CONFIG = [
  {
    value: "basic",
    label: ["Basic", "Info"],
    icon: Info,
  },
  {
    value: "product",
    label: ["Product", "Details"],
    icon: Package,
  },
  {
    value: "dimensions",
    label: ["Dimensions"],
    icon: Ruler,
  },
  {
    value: "distribution",
    label: ["Distribution"],
    icon: MapPin,
  },
  {
    value: "sourcing",
    label: ["Invoicing", "Matrix"],
    icon: Boxes,
  },
  {
    value: "finance",
    label: ["Finance", "Inputs"],
    icon: ReceiptText,
  },
  {
    value: "price",
    label: ["Pricing"],
    icon: Tag,
  },
  {
    value: "ftr",
    label: ["FTR"],
    icon: ReceiptText,
  },
  {
    value: "audit",
    label: ["Audit", "Trail"],
    icon: Info,
  },
] as const;

export const MODULES = [
  {
    id: "network",
    title: "Network Planning",
    subtitle: "Network Visibility Central",
    description:
      "Manage new launches and relaunches end-to-end. Track CBU lifecycle from creation through network transition with real-time visibility across all stakeholders.",
    icon: Network,
    path: "/dashboard",
    accent: "from-[#1f36c7] to-[#0d8ecf]",
    features: ["CBU Listing Master", "Status Flow Tracking", "Distribution & Sourcing Matrix", "Lifecycle Flags"],
    badge: "Active",
  },
  {
    id: "paid-bible",
    title: "Paid Bible",
    subtitle: "Assortment & Listing Automation",
    description:
      "Centralized system for tracking, validating, and reporting all assortment across channels. Answers what to sell, where, to whom, how, and when.",
    icon: BookOpen,
    path: API_BASE_ENV === 'qa' ? "/paid-bible" : '/overview',
    accent: "from-[#0d8ecf] to-[#00b0d7]",
    features: ["Basepack & Material Matrix", "Geo Applicability", "Network Updates Feed", "Amendment Requests"],
    badge: "Active",
  },
  {
    id: "ccr",
    title: "CCR",
    subtitle: "Customer Change Request",
    description:
      "Manage customer coverage replacements end-to-end. Track successor-predecessor transitions, DOH thresholds, depot mappings, and SLA compliance across National and Regional customers.",
    icon: GitCompareArrows,
    path: "/ccr",
    accent: "from-[#0d8ecf] to-[#00b0d7]",
    features: ["Trigger State Monitoring", "DOH Threshold Tracking", "Depot Mapping & Sourcing", "SLA & Escalation Management"],
    badge: "Active",
  },
  {
    id: "admin",
    title: "Admin Center",
    subtitle: "Configuration & Management",
    description:
      "Manage reference data, users, roles, and system configuration. Control channels, clusters, depots, and access permissions across the portal.",
    icon: Settings,
    path: "/admin",
    accent: "from-[#6366f1] to-[#8b5cf6]",
    features: ["Reference Data Management", "User & Role Management", "System Settings", "Security & Audit Logs"],
    badge: "Admin",
  },
];

export const header = {
  logoutLabel: 'Logout',
  homeLogoLabel: 'Unilever',
  selfHealingMasterLabel: 'Self-Healing Master'
}

export const notification = {
  viewAll: 'View all notifications',
  loadingNotifications: 'Loading notifications...',
  emptyNotif: "You're all caught up",
  title: "Notifications",
  headerEmptyNotif: "All caught up",
  markAllReadLabel: "Mark all as read",
  viewImpactedCbus: "View impacted CBUs",
}

export const home = {
  title: 'Network Visibility Portal',
  subTitle: 'Choose Your Module',
  description: "An integrated platform for end-to-end network launch automation, assortment management, and supply chain visibility.",
  footerContent: 'Unilever Supply Chain · Network Visibility Portal · Part of Self-Healing Master'
}

export const login = {
  copyRightMessage: `© ${new Date().getFullYear()} Unilever. Internal Use Only.`,
  signInHeader: "Sign in",
  signInDescription: "Use your Active Directory account",

};

export const CATEGORIES: { id: Category; label: string; icon: typeof Bell }[] = [
  { id: "all", label: "All", icon: Bell },
  { id: "bulk", label: "Bulk", icon: Layers },
  { id: "assignment", label: "Assignment", icon: UserCheck },
  { id: "finance", label: "Finance", icon: Mail },
];



export const rolePermission = {
  fullPermission: 'Full',
  partialPermission: 'Partial',
  none: 'None'
}

export const defaultPageSize = 10;
export const unauthToast = {
  title: "Session expired",
  description: "Please login again",
  variant: "destructive" as const,
};

export const applicationRole = {
  admin: 'Admin',
  networkPlanner: "Network Planner",
  superUser: "Super User",
  viewer: "Viewer",
  bgLead: 'BG Lead',
} as const;

export const unknownUser = "Unknown User";
export const ALL = "all";
export const NA = "N/A";
export const allStatusLabel = "All Statuses";
export const clearFilterButtonLabel = "Clear filters";
export const cancelButtonLabel = 'Cancel';
export const assignButtonLabel = "Assign";
export const filtersLabel = "Filters";
export const exportLabel = "Export";
export const PREDECESSOR_TOOLTIP_MESSAGE: string = "Predecessor code is only editable for Relaunch CBU";
export const PREV_TAB_LINK_LABEL = "Basic Info";
export const GEOGRAPHY_AND_DEPOT = "Geography & DC";
export const GEO = "Geo";
export const DEPOT = "DC";
export const STOCK_DISPATCHED = "Stock Dispatched";
export const CHANNEL_BY_GEOGRAPHY = "Channel by Geography";
export const DEPOT_SELECTION_MESSAGE = `Select geographies in the "Geo → DC" tab first to configure channels.`;
export const DISTRIBUTION_MATRIX_PREVIEW = "Distribution Matrix Preview";
export const COVERAGE_BY_GEO_DEPOT_AND_CHANNEL = "Shows coverage by geography, DC, and channel (per geography)"
export const SELECT_GEO_DEPOT_CHANNEL_TO_SEE_DISTRIBUTION = "Select geography, DC, and channels to see the distribution matrix.";
export const BACK_TO_DASHBOARD = "Back to Dashboard";
export const BACK_TO_OVERVIEW = "Back to Overview";
export const EDIT = "Edit";
export const RAISE_AMENDMENT_REQUEST = "Raise Amendment Request";
export const ENTRY_NOT_FOUND = "Entry not found";
export const STOCK_IN_MOTION = "Stock In Motion";
export const FIELD_SOURCED_FROM_DATA_NOT_EDITABLE = "Fields sourced directly from data are read-only. Only manually entered fields can be edited."
export const VIEWING_THIS_FROM_PAID_BIBLE = "You are viewing this entry from the Paid Bible. To request a change, use";
export const CENTRALIZED_TO_DECENTRALIZED_SWITCH_MESSAGE = " You've selected all geographies and depots in Centralized mode — this is equivalent to Decentralized sourcing. Would you like to switch the toggle to Decentralized instead?"
export const KEEP_SELECTING = "No, keep selecting";
export const SWITCH_TO_DECENTRALIZED = "Yes, switch to Decentralized";

export const NO_GEOGRAPHY_DATA_AVAILABLE = "No geography data available";
export const GEOGRAPHY = "Geography";
export const Available_Depots = "Available DC";

export const NETWORK_CHANGE_DATE_HINT = "Must be on or after today";

export const DISTRIBUTION_DEPOT = "Selected DC";
export const DISTRIBUTION_DEPOT_TOOLTIP = "DC selected in the Distribution Matrix tab and included in the current network configuration.";
export const SOURCING_DEPOT = "Invoicing DC";
export const SOURCING_DEPOT_TOOLTIP = "DC responsible for invoicing, fulfilling, and servicing customer orders for the selected DC.";
export const SOURCING_DEPOT_SELECTION_MESSAGE = "Configure which Invoicing DC is responsible for invoicing and fulfilling customer orders for each selected DC.";
export const SOURCING_BY_DEPOT = "Invoicing by DC";
export const DECENTRALIZED = "Decentralized";
export const CENTRALIZED = "Centralized";
export const DECENTRALIZED_TOOLTIP = "The selected DC acts as its own Invoicing DC and directly invoices and fulfils customer orders.";
export const CENTRALIZED_TOOLTIP = "Customer orders are invoiced and fulfilled by a designated Invoicing DC that is different from the selected DC.";
export const NO_GEO_SELECTED = "No geography selected in Distribution tab.";
export const SELECT_CLUSTER = "Select clusters in the Distribution tab first.";

// Network Status Flow - enum as key-value pairs
export const NETWORK_STATUS = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  PRICING_UPDATED: "Pricing Updated",
  PRODUCTION_STARTED: "Production Started",
  FTR_APPROVED: "FTR Approved",
  STOCK_MOVEMENT_INITIATED: "Stock Movement Initiated",
  NETWORK_TRANSITION_COMPLETE: "Network Transition Complete",
} as const;

export const STATUS_FLOW = [
  NETWORK_STATUS.DRAFT,
  NETWORK_STATUS.ACTIVE,
  NETWORK_STATUS.PRICING_UPDATED,
  NETWORK_STATUS.PRODUCTION_STARTED,
  NETWORK_STATUS.FTR_APPROVED,
  NETWORK_STATUS.STOCK_MOVEMENT_INITIATED,
  NETWORK_STATUS.NETWORK_TRANSITION_COMPLETE
] as const;

export const PIPELINE_KEY_MAP: Record<string, string> = {
  "Draft": "draft",
  "Active": "active",
  "Pricing Updated": "price_circular_updated",
  "Production Started": "production_started",
  "FTR Approved": "ftr_approved",
  "Stock Movement Initiated": "stock_movement_initiated",
  "Network Transition Complete": "nw_complete",
};
export const YES_LABEL = 'Yes';
export const NO_LABEL = 'No';


export const FINANCE_INPUTS: IFinanceInput = {
  mrp: "",

  retailer_margin: "",
  retailer_margin_type: "percentage",

  rs_margin: "",
  rs_margin_type: "percentage",

  price_off: "",
  price_off_type: "percentage",

  wrapper_price: "",

  production_activation: null,
  invoicing_activation: null,

  production_end_date: null,
  invoicing_end_date: null,

  rs_type: "",
  child_item_packed_with_parent: "",
  free_units_per_case: "",
  offer_mrp: "",
  offer_qty: "",
  f_price_circular_type: "",
  child_lot_code_mrp: "",
  child_cbu_code: "",
  child_description: "",
  child_region: "",
  child_channel: "",
  ratio: "",
  transfer_price: ""
};

export const FINANCE_FIELD_CONFIGS: IFinanceFieldConfig[] = [
  {
    label: "MRP",
    name: "mrp",
    inputType: "number",
    displayType: "Number",
    visibleFor: "always",
  },
  {
    label: "Retailer Margin",
    name: "retailer_margin",
    inputType: "number",
    typeSelectorName: "retailer_margin_type",
    visibleFor: "commonMargin",
  },
  {
    label: "RS Margin",
    name: "rs_margin",
    inputType: "number",
    typeSelectorName: "rs_margin_type",
    visibleFor: "commonMargin",
  },
  {
    label: "Price Off",
    name: "price_off",
    inputType: "number",
    typeSelectorName: "price_off_type",
    visibleFor: "launchOrRelaunch",
  },
  {
    label: "Price to be printed on wrapper by Factory",
    name: "wrapper_price",
    inputType: "number",
    displayType: "Number",
    visibleFor: "launchOrRelaunch",
  },
  {
    label: "Production Activation",
    name: "production_activation",
    inputType: "date",
    displayType: "Date",
    visibleFor: "activation",
  },
  {
    label: "Invoicing Activation",
    name: "invoicing_activation",
    inputType: "date",
    displayType: "Date",
    visibleFor: "activation",
  },
  {
    label: "Production End Date",
    name: "production_end_date",
    inputType: "date",
    displayType: "Date",
    visibleFor: "childParent",
  },
  {
    label: "Invoicing End Date",
    name: "invoicing_end_date",
    inputType: "date",
    displayType: "Date",
    visibleFor: "childParent",
  },
  {
    label: "RS Type",
    name: "rs_type",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Child Item Packed with Parent",
    name: "child_item_packed_with_parent",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Free Units per Case",
    name: "free_units_per_case",
    inputType: "number",
    displayType: "Number",
    visibleFor: "childParent",
  },
  {
    label: "Offer MRP",
    name: "offer_mrp",
    inputType: "number",
    displayType: "Number",
    visibleFor: "childParent",
  },
  {
    label: "Offer Quantity",
    name: "offer_qty",
    inputType: "number",
    displayType: "Number",
    visibleFor: "childParent",
  },
  {
    label: "F.Price Circular Based On Orginal MRP / Reduced MRP",
    name: "f_price_circular_type",
    inputType: "number",
    displayType: "Number",
    visibleFor: "childParent",
  },
  {
    label: "Child Lot Code MRP",
    name: "child_lot_code_mrp",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Child CBU Code",
    name: "child_cbu_code",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Child Description",
    name: "child_description",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Child Region",
    name: "child_region",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Child Channel",
    name: "child_channel",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Ratio",
    name: "ratio",
    inputType: "text",
    displayType: "String",
    visibleFor: "childParent",
  },
  {
    label: "Transfer Price",
    name: "transfer_price",
    inputType: "number",
    displayType: "Number",
    visibleFor: "childParent",
  },
];

export const LAUNCH_TYPES = new Set(["LAU-NL"]);
export const RE_LAUNCH_TYPES = new Set([
  "REL-BAPC",
  "REL-BFPC",
  "REL-CCC",
  "REL-GC",
  "REL-OAC",
  "REL-OFC",
  "REL-OPC",
  "REL-PC",
]);
export const CHILD_PARENT_TYPES = new Set(["CPPCC-FCP"]);
export const TRANSIT_TRIAL_TYPES = new Set(["TT-QPRCRP"]);

export const SELECT_ALL = "Select All";
export const DESELECT_ALL = "Deselect All";
export const CLEAR = "Clear";
export const CLUSTER = "Cluster";

export const CUSTOMER_CHAINS = "Customer Chains";
export const QCOM = "QCOM";
export const ECOM = "ECOM";
export const RETAIL = "RETAIL";
export const MT_RETAIL = "MT RETAIL";
export const CNC = "CNC";
export const CUSTOMER_MAPPING = "Customer Mapping";
export const CUSTOMER_CHAIN_SELECTIONS_MESSAGE = "Please select MT channels (QCOM, ECOM, CNC, MT RETAIL) in the Geo → Channel tab to configure customer mapping.";
export const CUSTOMER_CHAIN_MAPPING = "Customer Chain Mapping";
export const MT_CLUSTERS = "MT clusters";
export const CUSTOMER_CHAINS_SUBMESSAGE = "Select the customer chains that apply to each MT cluster.";
export const NO_CHANNEL_MESSAGE = "No channels selected for this cluster";

export const NETWORK_CHANGE_DATE = "Network Change Date";
export const PRICING_START_DATE = "Pricing Start Date";
export const PRICING_END_DATE = "Pricing End Date";
export const PRODUCTION_START_DATE = "Production Start Date";
export const PREDECESSOR_CBU = "Predecessor CBU";
export const SUCCESSOR_CBU = "Successor CBU";
export const DISTRIBUTION_PREVIEW = "Distribution Matrix Preview";
export const NO_DISTRIBUTION_DATA = "No distribution data selected.";
export const INVOICING_PREVIEW = "Invoicing Matrix Preview";
export const NO_SOURCING_DATA = "No invoicing data selected.";
export const FINANCE_INPUT = "Finance Inputs";

export const REVIEW_SUMMARY_DRAFT = "Review the summary below before moving this entry from Draft to Active.";
export const REVIEW_SUMMARY_POST_DRAFT = "Review the summary before submitting this entry.";
export const CONFIRM_ACTIVATION = "Confirm Activation";
export const CONFIRM_AND_SAVE = "Confirm and Save";