import * as React from "react";
import {
    activeBasepacks, mstnCleared, draft, priceInactive, slobRisk, mstnClearancePending, 
    material, statuses, channels, clusters, mstn, business_groups, sales_categories,
    small_c, format, customer_chain
} from "@/constants/overview";
import {type MultiSelectOption} from "@/components/ui/multi-select";

export interface IOverviewParams{
    basepack_status: string | string[];
    cluster_name: string | string[];
    channel_codes: string | string[];
    cbu_code: string;
    business_group: string | string[];
    mstn: string | string[];
    search: string;
    page: number
    page_size: number;
}

export interface IUseOverViewProps {
    params: IOverviewParams;
}


export type TMatStatus = "OK" | "Issue" | "In Progress";
export type TCardKey = typeof activeBasepacks | typeof mstnCleared | typeof draft;
export type TShadcnCardKey = typeof priceInactive | typeof slobRisk | typeof mstnClearancePending;
export type TMultiSelectFilterKey = 
    |typeof statuses 
    | typeof channels 
    | typeof clusters 
    | typeof business_groups 
    | typeof sales_categories 
    | typeof small_c 
    | typeof format
    | typeof customer_chain;
    
export type TInputFilterKey = typeof material;
export type TSelectFilterKey = typeof mstn;


export interface OverviewRefHandle {
  resetExpand: () => void;
}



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
        }
    |   {
            label: string;
            type: "select";
            key: TSelectFilterKey;
            width?: string;
            placeholder?: string;
        }
    


export interface IFiltersState {
    statuses: string[];
    channels: string[];
    material: string;
    clusters: string[];
    mstn: string;
    business_groups: string[];
    format: string[];
    small_c: string[];
    sales_categories: [];
    customer_chain: []
};


export interface IFiltersFieldProps {
    config: IFilterConfig[];
    filters: IFiltersState;
    setFilterHandler: (key: TInputFilterKey | TMultiSelectFilterKey | TSelectFilterKey, value: string | string[]) => void;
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
    mat_status: TMatStatus | null;
    mstn_percentage: number | null;
    mstn_clear: string | null | boolean;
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
    cluster: string | string[];
    channel: string | string[];
    mstn: string;
    basepack_status: string;
    bg: string;
    cbus: number;
    cbu_data: ICBUData[];
    activation_date: string | null;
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
export type TCbuCode = ICBUData["id"] | ICBUData["cbu_code"];
export type TOverviewAction = "navigate" | "paginate" | null;

 
export interface IDepot {
    depot_code: string;
    mstn_percentage: number | null;
}

export interface IMstnDepots {
    cbu_code: TCbuCode;
    depots: IDepot[]
}


export interface IPriceInactiveItem{
    cbu_code: string;
    description: string;
    mat_status: TMatStatus | null;
    price_active: boolean | null;
    price_end: string | null;
}


export interface IPriceInactiveQueryData {
    items: IPriceInactiveItem[];
    total: number;
    page: number;
    page_size: number;
}





export interface IPriceInactiveItem{
    cbu_code: string;
    description: string;
    mat_status: TMatStatus | null;
    price_active: boolean | null;
    price_end: string | null;
}
export interface IPriceInactiveData{
    items: IPriceInactiveItem[];
    total: number;
    page: number;
    page_size: number;
}



export interface ISlobRiskItem {
    cbu_code: string;
    description: string;
    mat_status: TMatStatus | null;
    predecessor_code: string | null;
    predecessor_doh: number | null;
    successor_doh: number | null;
    last_updated: string | null;
}
export interface ISlobRiskData{
    items: ISlobRiskItem[];
    total: number;
    page: number;
    page_size: number;
}


export interface IMstnClearanceItem{
    cbu_code: string;
    description: string;
    mat_status: TMatStatus | null;
    network_status: string | null;
    mstn_percentage: number | null;
    network_change_date: string | null;
    mstn_clear: string | null;
    depots: IDepot[];
}
export interface IMstnClearancePendingData{
    items: IMstnClearanceItem[];
    total: number;
    page: number;
    page_size: number;
    moc_number: number;
    moc_window_start: string;
    moc_window_end: string;
}


export interface ITriggerImprovementsQueryData{
    priceInactive: IPriceInactiveData | null;
    slobRisk: ISlobRiskData | null;
    mstnClearancePending: IMstnClearancePendingData | null;
} 



export interface IPopupProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: IPriceInactiveItem[] | IMstnClearanceItem[] | ISlobRiskItem[] | null;
    total: number;
    pageSize: number
};




export interface IActiveDialogCbuDetails{
   cbu_code: string;
   description: string;
   network_change_date: string;
   mstn_cleared: boolean;
   last_updated: string;
   depots: IDepot[]
}

export interface IActiveDialogBasepack {
    basepack_code: TBasepackRowId;
    basepack_description: string;
    mstn_all_cleared: boolean;
    mstn_moc_code: string;
    criteria_met: boolean;
    approvals_required: string[];
    cbu_details: IActiveDialogCbuDetails[]
}


export interface IPageState {
    savedPage: number;
    savedFilters: IFiltersState;
    savedShowFilters: boolean;
    savedExpandedId: string | null;
    savedCbuExpandedId: number | null;
}