import { ComponentType } from "react";
import { IAmendmentStep, ITypeOption, type TEditView } from "@/../shared/types/amendment-request";
import TypeStep from "@/pages/amendment-request/type-step";
import EditStep from "@/pages/amendment-request/edit-step";
import ReviewStep from "@/pages/amendment-request/review-step";

import GeoExtensionEdit from "@/pages/amendment-request/geo-extension-edit";
import ChannelAmendmentEdit from "@/pages/amendment-request/channel-amendment-edit";
import SourcingAmendmentEdit from "@/pages/amendment-request/sourcing-amendment-edit";

import { 
    Map, Radio, PackageSearch,
    Check, Plus, X
} from "lucide-react";



export const GEO_EXTENSION_INDICATOR: {label: string; bgColor: string}[] = [
    {label: "Current selection", bgColor: "bg-blue-500"},
    {label: "New addition (click to toggle)", bgColor: "bg-emerald-500"},
    {label: "Available", bgColor: "border border-border bg-white"},
]

export const CHANNEL_AMENDMENT_INDICATOR: {label: string; style: string; icon?: ComponentType<{ className?: string }>;}[] = [
    {label: "Current (click to remove)", style: "border-[#00b0d7] bg-[#00b0d7]", icon: Check},
    {label: "Adding (click to cancel)", style: "border-emerald-500 bg-emerald-500", icon: Plus},
    {label: "Removing (click to cancel)", style: "border-red-400 bg-red-400", icon: X},
    {label: "Available", style: "border-border bg-white"},
]



export const AMENDMENT_STEPS: IAmendmentStep[] = [
    { id: 1, label: "Type", component: TypeStep},
    { id: 2, label: "Edit", component: EditStep},
    { id: 3, label: "Review", component: ReviewStep},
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
        key: "channelAmenrment",
    },
    {
        id: 3,
        label: "Sourcing Amendment",
        description: "Change the sourcing mode or centralized geography / depot scope",
        icon: PackageSearch,
        key: "sourcingAmendment"
    },
]

export const EDIT_VIEW_COMPONENT: TEditView = {
    geoExtension: GeoExtensionEdit,
    channelAmenrment: ChannelAmendmentEdit,
    sourcingAmendment: SourcingAmendmentEdit
}