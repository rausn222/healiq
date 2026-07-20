import {type TCardKey, type TShadcnCardKey, IFilterConfig, IPageState } from "@/../shared/types/overview";

export const activeBasepacks = "activeCount";
export const mstnCleared = "mstnClearedCount";
export const draft = "draftCount";

export const priceInactive = "priceInactive";
export const slobRisk = "slobRisk";
export const mstnClearancePending = "mstnClearancePending";

export const material = "material";
export const statuses = "statuses"
export const channels = "channels"
export const clusters = "clusters"
export const mstn = "mstn"
export const business_groups = "business_groups";
export const sales_categories = "sales_categories";
export const small_c = "small_c";
export const format = "format";
export const customer_chain = "customer_chain";


export const kpiCards: { title: string; backgroundClass: string; key: TCardKey }[] = [
    {
        title: "Total Active Basepacks",
        backgroundClass: "bg-[linear-gradient(135deg,_#1f36c7_0%,_#0d8ecf_100%)]",
        key: "activeCount",
    },
    {
        title: "MSTN Cleared",
        backgroundClass: "bg-[linear-gradient(135deg,_#059669_0%,_#10b981_100%)]",
        key: "mstnClearedCount",
    },
    {
        title: "Draft",
        backgroundClass: "bg-[linear-gradient(135deg,_#f59e0b_0%,_#f97316_100%)]",
        key: "draftCount",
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
    type: "select",
    key: "mstn",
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
    {
    label: "Format",
    type: "multiselect",
    key: "format",
    width: "w-50",
    placeholder: "All Formats",
  },
    {
    label: "Sales Category",
    type: "multiselect",
    key: "sales_categories",
    width: "w-50",
    placeholder: "All Sales Categories",
  },
  {
    label: "Small C",
    type: "multiselect",
    key: "small_c",
    width: "w-50",
    placeholder: "All Small Cs",
  },
  {
    label: "Customer",
    type: "multiselect",
    key: "customer_chain",
    width: "w-45",
    placeholder: "All Small Customer",
  },
]


export const basepackExportOptions = [
  {
    title: "All visible",
    key: "all"
  },
  {
    title: "All basepacks",
    key: "allBasepacks"
  },
  {
    title: "Choose specific",
    key: "chooseSpecific"
  }
]

export const basepackColumns = [
  {
    title: "Basepack Name",
    key: "basepack_name"
  },
  {
    title: "Basepack Code",
    key: "basepack_code"
  },
  {
    title: "Sales Category",
    key: "sales_category"
  },
  {
    title: "Brand",
    key: "brand"
  },
  {
    title: "Business Group",
    key: "business_group"
  },
  {
    title: "Location / Cluster",
    key: "cluster"
  },
  {
    title: "Channels",
    key: "channels"
  },
  {
    title: "Basepack Status",
    key: "basepack_status"
  },
  {
    title: "Network Planner",
    key: "network_planner"
  },
  {
    title: "PB Owner",
    key: "pb_owner"
  },
  {
    title: "MSTN Clearance (CBU)",
    key: "mstn_clearance"
  }
]

export const cbuColumns = [
  {
    title: "CBU Code",
    key: "cbu_code"
  },
  {
    title: "Description",
    key: "description"
  },
  {
    title: "NW Status",
    key: "nw_status"
  },
  {
    title: "Mat. Status",
    key: "mat_status"
  },
  {
    title: "Type of Network",
    key: "type_of_network"
  },
  {
    title: "MSTN %",
    key: "mstn_percentage"
  },
  {
    title: "NW Change Date",
    key: "nw_change_date"
  },
  {
    title: "MSTN Clear",
    key: "mstn_clear"
  },
  {
    title: "Predecessor DOH",
    key: "predecessor_doh"
  },
  {
    title: "Price Active",
    key: "price_active"
  },
  {
    title: "Price End",
    key: "price_end"
  },
  {
    title: "MRP",
    key: "mrp"
  },
  {
    title: "EAN",
    key: "ean"
  },
  {
    title: "Grammage",
    key: "grammage"
  },
  {
    title: "SLOB Risk",
    key: "slob_risk"
  }
]


export const pageState: IPageState = {
    savedPage: 1,
    savedFilters: {
        statuses: [], channels: [],
        material: "", clusters: [], 
        mstn: "", business_groups: [],
        format: [], small_c: [],
        sales_categories: [],
        customer_chain: [],
    },
    savedShowFilters: false,
    savedExpandedId: null,
    savedCbuExpandedId: null,   
}