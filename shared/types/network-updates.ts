import {newLaunches, relaunches} from "@/constants/network-updates";

export interface INetworkUpdatesParams {
    relaunchPage?: number;
    newLaunchPage?: number;
    pageSize?: number;
}

export type subTab = typeof relaunches | typeof newLaunches


export interface INewLaunches {
    last_update: string;
    bg_category: string;
    brand: string;
    basepack: string;
    material_code: string;
    description: string;
    grammage: number;
    mrp: number | null;
    case_cfg: number;
    ean: string;
    artwork: string | null;
    clusters: string[];
    channels: string[];
    network_status: string;
    price_valid: string | null;
}

export interface IRelaunch {
    last_update: string;
    bg_category: string;
    brand: string;
    basepack: string;
    old_cbu: string | null;
    new_cbu: string;
    grammage_new: number;
    grammage_old: number | null;
    grammage_change: number | null;
    mrp: number | null;
    old_case_cfg: number | null;
    new_case_cfg: number;
    old_ean: string | null;
    new_ean: string;
    artwork: string | null;
    clusters: string[];
    channels: string[];
    network_status: string;
    price_valid: string;
}