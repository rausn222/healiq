import { ComponentType, ReactNode } from "react";
import {ChannelMaster} from "@/../src/controllers/useReferenceData";

export type TTypeOptionKey =
  | "geoExtension"
  | "channelAmendment"
  | "sourcingAmendment";
  

export interface IUseAmendmentExtendedProps {
    cubCode: string;
    onOpenChange?: (open: boolean) => void;
}

export interface IRaisedAmendment {
    cbu_code: string;
    channel_amendment: string[];
    geo_amendment: string[];
    status_change: string[];
}

export interface IAmendDepot {
    depotId: number | null;
    depotName: string | null;
    depotKey: string;
}

export interface IAmendCluster {
    id: number | null;
    clusterId: number | null;
    geoId: number | null;
    geoName: string | null;
    geoKey: string | null;
    depotCount: number;
    depots: IAmendDepot[];
}


export interface IGeoAmemdDepotDom extends IAmendDepot {
    isChecked: boolean;
    isPreCheck: boolean;
    isAdded: boolean;
    isRemoved: boolean;
}

export interface IGeoAmemdClusterDom extends IAmendCluster {
    isPreSelected: boolean;
    isChecked: boolean;
    isAllDepotChecked: boolean;
    depots: IGeoAmemdDepotDom [];
}

export interface IGeoAmemdDepotReviewDom extends IAmendDepot {
    isPreSelected: boolean;
    isAdded: boolean;
    isRemoved: boolean;
    isExist: boolean;
}

export interface IGeoAmemdClusterReviewDom extends IAmendCluster {
    isPreSelected: boolean;
    isAdded: boolean;
    isRemoved: boolean;
    isExist: boolean;
    addedDepotCount: number;
    removedDepotCount: number;
    depots: IGeoAmemdDepotReviewDom [];
}



export interface IClusters {
    geoId: number;
    geoName: string | null;
    depotCodes: string[] | null;
}


export interface IGeoExtensionIndecator {
    label: string; 
    bgColor: string
}

export interface IChannelAmendmentIndecator {
    label: string; 
    style: string; 
    icon?: ComponentType<{ className?: string }>;
}

export interface ICbuInfoProps {
    cbuCode: string | null;
    materialDescription: string | null;
    brand: string | null;
    basepackId?: string | null;
    raisedBy?: string | null;
}

export interface IAmendmentRequestPopupProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cbuInfo: ICbuInfoProps | null;
    clusters: IAmendCluster[] | null;
    channels: ChannelMaster[] | null;
    selectedGeo: string[] | null;
    selectedDepotKeys:  string[] | null;
    topChannels: any[];
    mtSubChannels: any[];
    channelMapping: Record<string, string[]>;
}

export interface IAmendmentStep {
    id: number;
    label: string;
    component: ComponentType<any>
}


export interface IStepIndicatorProps {
    steps: IAmendmentStep[];
    currentStep: number;
}

export interface ITypeStepProps {
    selectType: TTypeOptionKey | null;
    selectTypeHandler: (type: TTypeOptionKey) => void;
    isLoading: boolean;
    PendingRequest: ReactNode | null;
}


export interface ITypeOption {
    id: number;
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
    key: TTypeOptionKey;
}


export interface IGeoRequestedDistributionDepot {
    depot_id: number | null;
}

export interface IGeoRequestedDistribution{
    cluster_id: number | null;
    depots: IGeoRequestedDistributionDepot[];
}


export interface IGeoExtensionProps {
    clusterDom: IGeoAmemdClusterDom[] | null;
    clusterReviewDom: IGeoAmemdClusterReviewDom[] | null;
    initialGeoCount: number; 
    initialDepotCount: number;
    addedGeos: string[] | null; 
    addedGeoCount: number;
    removedGeos: string[] | null; 
    removedGeoCount: number;
    addedDepots: string[] | null; 
    addedDepotCount: number;
    removedDepots:  string[] | null; 
    removedDepotCount: number;
    businessJustification: string;
    geoRequestedDistribution: IGeoRequestedDistribution[];
    geoCheckHandler: (checked: boolean, geo: string) => void;
    depoCheckHandler: (checked: boolean, depot: string) => void;
    allDepotCheckHandler: (checked: boolean, geo: string) => void;
    setBusinessJustification: React.Dispatch<React.SetStateAction<string>>
}



export interface IChannelRequestedDistribution {
    cluster: string;
    channels: string[];
}


export interface IChannelAmendmentProps {
    addedChannel: string[] | null; 
    addedChannelCount: number; 
    removedChannel: string[] | null; 
    removedChannelCount: number;
    channelHeaderDom: any;
    channelBodyDom: any[];
    channelReviewDom: any[];
    businessJustification: string;
    requestedDistribution: IChannelRequestedDistribution[];
    onCheckedChangeHandler: (checked: boolean, value: string) => void;
    onClickChangeHandler: (checked: boolean, value: string) => void;
    setBusinessJustification: React.Dispatch<React.SetStateAction<string>>
}

export interface ISourcingAmendmentProps {}








export interface IEditStepProps {
    selectType: TTypeOptionKey;
    geoExtensionAmendment: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
}

export interface IEditStepComponentMap {
    geoExtension: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
}

export type TEditView = {
    [K in TTypeOptionKey]: ComponentType<IEditStepComponentMap[K]>;
};





export interface IReviewStepProps {
    selectType: TTypeOptionKey;
    geoExtensionAmendment: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
}

export interface IReviewStepComponentMap {
    geoExtension: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
}

export type TReviewView = {
    [K in TTypeOptionKey]: ComponentType<IReviewStepComponentMap[K]>;
};