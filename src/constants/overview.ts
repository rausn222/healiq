import {type TCardKey, type TShadcnCardKey, IFilterConfig} from "@/../shared/types/overview";


export const activeBasepacks = "activeBasepacks";
export const mstnCleared = "mstnCleared";
export const draft = "draft";
export const priceInactive = "priceInactive";
export const slobRisk = "slobRisk";
export const mstnClearancePending = "mstnClearancePending";

export const material = "material";
export const statuses = "statuses"
export const channels = "channels"
export const clusters = "clusters"
export const mstns = "mstns"
export const business_groups = "business_groups";


export const kpiCards: { title: string; backgroundClass: string; key: TCardKey }[] = [
    {
        title: "Total Active Basepacks",
        backgroundClass: "bg-[linear-gradient(135deg,_#1f36c7_0%,_#0d8ecf_100%)]",
        key: "activeBasepacks",
    },
    {
        title: "MSTN Cleared",
        backgroundClass: "bg-[linear-gradient(135deg,_#059669_0%,_#10b981_100%)]",
        key: "mstnCleared",
    },
    {
        title: "Draft",
        backgroundClass: "bg-[linear-gradient(135deg,_#f59e0b_0%,_#f97316_100%)]",
        key: "draft",
    },
];


export const shadcnCards: {title: string; rule: string; stakeholder: string; border: string; badge: string; key: TShadcnCardKey}[] = [
  {
    title: "Price Inactive", 
    rule: "MSTN coverage > 80% but price inactive for respective channel", 
    stakeholder: "Network Planner", 
    border: "border-l-red-400",
    badge: "bg-red-100 text-red-700",
    key: "priceInactive"
  },
  {
    title: "SLOB Risk", 
    rule: "CBU status is Network Transition Complete AND Predecessor DOH exceeds Successor DOH by more than 5 days", 
    stakeholder: "Availability Planner", 
    border: "border-l-amber-400",
    badge: "bg-amber-100 text-amber-700",
    key: "slobRisk"
  },
  {
    title: "MSTN Clearance Pending — MOC",
    rule: "New launch packs due for MSTN clearance check (Days 8–11 of current MOC) where clearance is not yet achieved",
    stakeholder: "Paid Bible Owner",
    border: "border-l-blue-400",
    badge: "bg-blue-100 text-blue-700",
    key: "mstnClearancePending"
  }
]


export const overviewFilters: IFilterConfig[] = [
  {
    label: "Basepack Status",
    type: "multiselect",
    key: "statuses",
    width: "w-44",
    placeholder: "All Status",
  },
  {
    label: "Channel",
    type: "multiselect",
    key: "channels",
    width: "w-36",
    placeholder: "All Channels",
  },
  {
    label: "Material",
    type: "input",
    key: "material",
    width: "w-40",
    placeholder: "Search material…",
  },
  {
    label: "Location (Cluster)",
    type: "multiselect",
    key: "clusters",
    width: "w-48",
    placeholder: "All Location",
  },
  {
    label: "MSTN Clearance",
    type: "multiselect",
    key: "mstns",
    width: "w-45",
    placeholder: "All",
  },
  {
    label: "Business Group",
    type: "multiselect",
    key: "business_groups",
    width: "w-50",
    placeholder: "All BGs",
  },
]