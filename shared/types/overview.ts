import * as React from "react";
import {
    activeBasepacks, mstnCleared, draft, priceInactive, slobRisk, mstnClearancePending, 
    material, statuses, channels, clusters, mstns, business_groups
} from "@/constants/overview";
import {type MultiSelectOption} from "@/components/ui/multi-select";

export interface IOverviewParams{
    basepack_status: string | string[];
    cluster_name: string;
    channel_code: string;
    basepack_code: string;
    business_group: string;
    mstn: string;
    search: string;
    page: number
    page_size: number;
}

export type CardKey = typeof activeBasepacks | typeof mstnCleared | typeof draft;
export type ShadcnCardKey = typeof priceInactive | typeof slobRisk | typeof mstnClearancePending;
export type MultiSelectFilterKey = typeof statuses | typeof channels | typeof clusters | typeof mstns | typeof business_groups;
export type InputFilterKey = typeof material;

export type FilterConfig =
    |  {
            label: string;
            type: "multiselect";
            key: MultiSelectFilterKey;
            width?: string;
            placeholder?: string;
        }
    |   {
            label: string;
            type: "input";
            key: InputFilterKey;
            width?: string;
            placeholder?: string;
        };


export interface FiltersState {
    statuses: string[];
    channels: string[];
    material: string;
    clusters: string[];
    mstns: string[];
    business_groups: string[];
};


export interface FiltersFieldProps {
    config: FilterConfig[];
    filters: FiltersState;
    setFilters: React.Dispatch<React.SetStateAction<FiltersState>>;
    filterOptions: Partial<Record<keyof FiltersState, MultiSelectOption[]>>;
};


export type ComparableFieldValue =
    | string
    | number
    | boolean
    | bigint
    | Date
    | null
    | undefined;