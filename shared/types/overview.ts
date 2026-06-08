import * as React from "react";
import {
    activeBasepacks, mstnCleared, draft, priceInactive, slobRisk, mstnClearancePending, 
    material, statuses, channels, clusters, mstns, business_groups
} from "@/constants/overview";
import {type MultiSelectOption} from "@/components/ui/multi-select";

export interface IOverviewParams{
    basepack_status: string | string[];
    cluster_name: string | string[];
    channel_code: string | string[];
    cbu_code: string;
    business_group: string | string[];
    mstn: string | string[];
    search: string;
    page: number
    page_size: number;
}



export type TCardKey = typeof activeBasepacks | typeof mstnCleared | typeof draft;
export type TShadcnCardKey = typeof priceInactive | typeof slobRisk | typeof mstnClearancePending;
export type TMultiSelectFilterKey = typeof statuses | typeof channels | typeof clusters | typeof mstns | typeof business_groups;
export type TInputFilterKey = typeof material;


export interface IBasepackStatus {
    activeCount: number;
    draftCount: number;
    mstnClearedCount: number;
    currentMoc: string;
}

export type TCurrentMoc = IBasepackStatus["currentMoc"];


export type IFilterConfig =
    |  {
            label: string;
            type: "multiselect";
            key: TMultiSelectFilterKey;
            width?: string;
            placeholder?: string;
        }
    |   {
            label: string;
            type: "input";
            key: TInputFilterKey;
            width?: string;
            placeholder?: string;
        };


export interface IFiltersState {
    statuses: string[];
    channels: string[];
    material: string;
    clusters: string[];
    mstns: string[];
    business_groups: string[];
};


export interface IFiltersFieldProps {
    config: IFilterConfig[];
    filters: IFiltersState;
    setFilters: React.Dispatch<React.SetStateAction<IFiltersState>>;
    filterOptions: Partial<Record<keyof IFiltersState, MultiSelectOption[]>>;
};


export type ComparableFieldValue =
    | string
    | number
    | boolean
    | bigint
    | Date
    | null
    | undefined;




export interface ICBUData {
    id: number;
    cbu_code: string;
    description: string;
    network_status: string;
    type_of_network: string;
    network_change_date: string; // or Date if you parse it
    mat_status: string | null;
    mstn_percentage: number | null;
    mstn_clear: string | null;
    predecessor_cbu_doh: string | null;
    price_active: number | null;
    price_end: number | null;
    network_planner: string;
    small_c: string;
    brand: string;
}



export interface IBasepackData {
    basepack_code: string;
    basepack_description: string;
    cluster: string;
    channel: string[];
    mstn: string;
    basepack_status: string;
    bg: string;
    cbus: number;
    cbu_data: ICBUData[];
}

export interface IMetaData {
    total: number;
    page: number;
    size: number;
    pages: number;
}


export interface IBasepacksQueryData {
    basepacks: IBasepackData[];
    meta?: IMetaData;
}



export interface IBasepackGridRow extends IBasepackData {
    id: string;
    small_c: string | null;
    brand: string | null;
}


export type TBasepackRowId = IBasepackGridRow["id"] | IBasepackGridRow["basepack_code"];

export type TOverviewAction = "navigate" | "paginate" | null;

 