import { 
    IAmendmentStep, ITypeOption, type TEditView, type TReviewView, 
    IAmendmentIndecator, IChannelAmendmentIndecator,
    TTypeOptionKey, RaisedAmendmentKey
} from "@/../shared/types/amendment-request";
import TypeStep from "@/pages/amendment-request/type-step";
import EditStep from "@/pages/amendment-request/edit-step";
import ReviewStep from "@/pages/amendment-request/review-step";

import GeoExtensionEdit from "@/pages/amendment-request/geo-extension-edit";
import ChannelAmendmentEdit from "@/pages/amendment-request/channel-amendment-edit";
import SourcingAmendmentEdit from "@/pages/amendment-request/sourcing-amendment-edit";
import CustomerChainAmendmentEdit from "@/pages/amendment-request/customer-chain-amendment-edit";
import NetworkChangeDateAmendmentEdit from "@/pages/amendment-request/network-change-date-amendment-edit";

import GeoExtensionReview from "@/pages/amendment-request/geo-extension-review";
import ChannelAmendmentReview from "@/pages/amendment-request/channel-amendment-review";
import SourcingAmendmentReview from "@/pages/amendment-request/sourcing-amendment-review";
import CustomerChainAmendmentReview from "@/pages/amendment-request/customer-chain-amendment-review";
import NetworkChangeDateAmendmentReview from "@/pages/amendment-request/network-change-date-amendment-review";


import { Map, Radio, PackageSearch, Users, CalendarClock, Check, Plus, X } from "lucide-react";



export const AMENDMENT_KEY_MAP: Record<TTypeOptionKey, RaisedAmendmentKey | null> = {
    geoExtension: "geo_amendment",
    channelAmendment: "channel_amendment",
    sourcingAmendment: "sourcing_amendment",
    customerChainAmendment: "customer_chain_amendment",
    networkChangeDateAmendment: "ncd_amendment",
} as const


export const AMENDMENT_KEY_MESSAGE_MAP: Record<TTypeOptionKey, string> = {
    geoExtension: "Geo Amendment",
    channelAmendment: "Channel Amendment",
    sourcingAmendment: "Sourcing Amendment",
    customerChainAmendment: "Customer Chain Amendment",
    networkChangeDateAmendment: "Network Change Date Amendment"
} as const;


export const AMENDMENT_STEPS: IAmendmentStep[] = [
    { id: 1, label: "Type", component: TypeStep},
    { id: 2, label: "Edit", component: EditStep},
    { id: 3, label: "Review", component: ReviewStep},
]


export const GEO_EXTENSION_INDICATOR: IAmendmentIndecator[] = [
    {label: "Current selection", bgColor: "bg-blue-500"},
    {label: "New added (click to toggle)", bgColor: "bg-emerald-500"},
    {label: "Not selected / removed", bgColor: "bg-red-500"},
]

export const GEO_EXTENSION_REVIEW_INDICATOR: IAmendmentIndecator[] = [
    {label: "Existing", bgColor: "bg-blue-500"},
    {label: "Adding", bgColor: "bg-emerald-500"},
    {label: "Removing", bgColor: "bg-red-500"},
]

export const CHANNEL_AMENDMENT_INDICATOR: IChannelAmendmentIndecator[] = [
    {label: "Current (click to remove)", style: "border-[#00b0d7] bg-[#00b0d7]", icon: Check},
    {label: "Adding (click to cancel)", style: "border-emerald-500 bg-emerald-500", icon: Plus},
    {label: "Removing (click to cancel)", style: "border-red-400 bg-red-400", icon: X},
    {label: "Available", style: "border-border bg-white"},
]

export const CHANNEL_AMENDMENT_REVIEW_INDICATOR: IAmendmentIndecator[] = [
    {label: "Existing", bgColor: "bg-blue-500"},
    {label: "Adding", bgColor: "bg-emerald-500"},
    {label: "Removing", bgColor: "bg-red-500"},
]

export const SOURCING_AMENDMENT_REVIEW_INDICATOR: IAmendmentIndecator[] = [
    {label: "Decentralized", bgColor: "bg-blue-500"},
    {label: "Centralized", bgColor: "bg-emerald-500"},
]


export const CUSTOMAR_CHAIN_REVIEW_INDICATOR: IAmendmentIndecator[] = [
    {label: "Existing", bgColor: "bg-blue-500"},
    {label: "Adding", bgColor: "bg-emerald-500"},
    {label: "Removing", bgColor: "bg-red-500"},
]


export const TYPE_OPTIONS: ITypeOption[] = [
    {
        id: 1,
        label: "Geo Extension",
        description: "Extend distribution to additional geographies or clusters",
        icon: Map,
        key: "geoExtension",
    },
    {
        id: 2,
        label: "Channel Amendment",
        description: "Add or remove trade channels per cluster (GT, MT, Ecom, KA…)",
        icon: Radio,
        key: "channelAmendment",
    },
    {
        id: 3,
        label: "Sourcing Amendment",
        description: "Change the sourcing mode or centralized geography / depot scope",
        icon: PackageSearch,
        key: "sourcingAmendment"
    },
    {
        id: 4,
        label: "Customer Chain Amendment",
        description: "Amend MT sub-channel customer chains mapped against a cluster",
        icon: Users,
        key: "customerChainAmendment"
    },
    {
        id: 5,
        label: "Network Change Date Amendment",
        description: "Request a revised network change date due to MSTN clearance not met",
        icon: CalendarClock,
        key: "networkChangeDateAmendment"
    },
]

export const GEO_REVIEW_SECTION = [
    {title: "Existing Geographies (no change)", key: "existing"}, 
    {title: "Added Geographies", key: "added"}, 
    {title:"Remove Geographies", key: "removed"}
]

export const EDIT_VIEW_COMPONENT: TEditView = {
    geoExtension: GeoExtensionEdit,
    channelAmendment: ChannelAmendmentEdit,
    sourcingAmendment: SourcingAmendmentEdit,
    customerChainAmendment: CustomerChainAmendmentEdit,
    networkChangeDateAmendment: NetworkChangeDateAmendmentEdit
}

export const REVIEW_VIEW_COMPONENT: TReviewView = {
    geoExtension: GeoExtensionReview,
    channelAmendment: ChannelAmendmentReview,
    sourcingAmendment: SourcingAmendmentReview,
    customerChainAmendment: CustomerChainAmendmentReview,
    networkChangeDateAmendment: NetworkChangeDateAmendmentReview
}


export const SOURCING_EDIT_VIEW_BTN = ["decentralized", "centralized"]

export const APPROVAL_CHAIN = ["Supply Planner", "Demand Planner", "Network Planner", "NCSM"]


export const REJECTION_REASONS: string[] = [
    "Insufficient MSTN coverage (< 80%)",
    "TDP estimates not built in DP tool",
    "Production capacity not confirmed",
    "Logistics routing not ready",
    "Price activation pending",
    "Other — refer to comments",
];

export const OTHER_REASON = "Other — refer to comments";