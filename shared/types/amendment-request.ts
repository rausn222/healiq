import { ComponentType, ReactNode } from "react";
import {ChannelMaster} from "@/../src/controllers/useReferenceData";
import type { Dispatch, SetStateAction } from "react";


export type TDataField = Date | string | null;

export type TTypeOptionKey =
  | "geoExtension"
  | "channelAmendment"
  | "sourcingAmendment"
  | "customerChainAmendment"
  | "networkChangeDateAmendment";

  

export interface IUseAmendmentExtendedProps {
    cubCode: string;
    onOpenChange?: (open: boolean) => void;
}

export interface IRaisedAmendment {
    cbu_code: string;
    channel_amendment?: string[];
    geo_amendment?: string[];
    ncd_amendment?: string[];
    sourcing_amendment?: string[];
    customer_chain_amendment?: string[];
}

export type RaisedAmendmentKey = Exclude<keyof IRaisedAmendment, "cbu_code">;

export interface IAmendDepot {
    depotId: number;
    depotName: string;
    depotKey: string;
}

export interface IAmendCluster {
    id: number;
    clusterId: number;
    geoId: number;
    geoName: string;
    geoKey: string;
    depotCount: number;
    depots: IAmendDepot[];
}


export interface ICustomerChain {
  id: number;
  customer_chain_code: string;
  customer_chain_description: string;
  customer_chain_name: string | null;
}

export interface ISubChannelCustomerChain {
  subchannel: string;
  customer_chains: ICustomerChain[];
}

export interface IClusterCustomerChain {
  cluster: string;
  subchannels: ISubChannelCustomerChain[];
}

export interface ICustomerChainMap {
    id: number;
    customer_chain_code: string;
    customer_chain_description: string;
}

export interface IClusterCustomerChainMap{
    cluster: string;
    subchannel: string;
    customer_chains: ICustomerChainMap[] | null;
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


export interface IAmendmentIndecator {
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
    networkChangeDate?: string | null;
}


export interface ISourcingDepot {
    depot_id: number;
    sourcing_depot_id: number;
    is_centralized: boolean;
};

export interface ISourcingMatrixItem {
    cluster_id: number;
    depots: ISourcingDepot[] | null;
};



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
    sourcingMatrix: ISourcingMatrixItem[] | null;
    customerChains: IClusterCustomerChain[] | null;
    customerChainsMap: IClusterCustomerChainMap[] | null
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
    effectiveDate: TDataField; 
    businessJustification: string;
    geoRequestedDistribution: IGeoRequestedDistribution[];
    geoCheckHandler: (checked: boolean, geo: string) => void;
    depoCheckHandler: (checked: boolean, depot: string) => void;
    allDepotCheckHandler: (checked: boolean, geo: string) => void;
    setBusinessJustification: React.Dispatch<React.SetStateAction<string>>;
    setEffectiveDate: Dispatch<SetStateAction<TDataField>>;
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
    effectiveDate: TDataField;
    businessJustification: string;
    requestedDistribution: IChannelRequestedDistribution[];
    onCheckedChangeHandler: (checked: boolean, value: string) => void;
    onClickChangeHandler: (checked: boolean, value: string) => void;
    setBusinessJustification: React.Dispatch<React.SetStateAction<string>>;
    setEffectiveDate: Dispatch<SetStateAction<TDataField>>;
}

export type TSourcingType = "decentralized" | "centralized";


export interface ISourcingDom {
    geography: string;
    selectedDepot: string;
    depotKey: string;
}

export interface ISourcingReviewDom {
    geoName: string; 
    depotId: string,
    sourcingDepotId: string,
    isCentralized: boolean;
}


export interface ISourcingAmendmentProps {
    sourcingType: TSourcingType;
    sourcingDom: ISourcingDom[] | null;
    depotSourceMap: Record<string, string>;
    sourcingDepots: string[] | null;
    disabledDepotSet: Set<string>;
    sourcingReviewDom: ISourcingReviewDom[] | null;
    effectiveDate: TDataField;
    businessJustification: string;
    sourcingMap: ISourcingMatrixItem[] | null | undefined;
    isChangedDepotSourceMap: boolean;
    changeSourcingTypeHandler:(type: TSourcingType)=>void;
    changeDepotSourceMapHandler: (key: string, value: string) => void;
    resetDepotSourceMapHandler: (key: string) => void;
    setBusinessJustification: Dispatch<SetStateAction<string>>;
    setEffectiveDate: Dispatch<SetStateAction<TDataField>>;
}


export interface ISubChannelCustomerChainDom {
    subchannel: string;
    customerChains: string[] | null;
}

export interface IClusterCustomerChainDom {
    cluster: string;
    subchannels: ISubChannelCustomerChainDom[] | null;
}


export interface ICustomerChainsReview {
    added: string[];
    removed: string[];
    unchanged: string[];
}

export interface ISubchannelReview {
    subchannel: string;
    customerChains: ICustomerChainsReview;
}

export interface IReviewItem {
    cluster: string;
    subchannels: ISubchannelReview[] | null;
}



export interface IPayloadSubchannel{
    channel: string;
    subchannel: string;
    customer_chain_id: number;
};

export interface IPayloadItem{
    cluster: string;
    subchannels: IPayloadSubchannel[];
};



export interface ICustomerChainAmendmentProps {
    effectiveDate: TDataField; 
    customerChainDom: IClusterCustomerChainDom[] | null;
    customerChainReviewDom: IReviewItem[] | null;
    selectedCustomerChains: Record<string, string[]>;
    businessJustification: string;
    hasCustomerChainChanges: boolean;
    createCustomerChainPayload: IPayloadItem[];
    handleCustomerChainChange: (key: string, value: string[]) => void;
    setBusinessJustification: Dispatch<SetStateAction<string>>;
    setEffectiveDate: Dispatch<SetStateAction<TDataField>>;
    handleSelectAllClusterCustomerChains: (cluster: string) => void;
    handleClearClusterCustomerChains:  (cluster: string) => void;
}



export type TNCDDataField = Date | string | null;

export interface INetworkChangeDateAmendmentProps {
    currentNetworkChangeDate: string | null;
    requestedNetworkChangeDate: string | null;
    requestedNCDate: TNCDDataField;
    effectiveDate: TNCDDataField;
    businessJustification: string;
    setRequestedNCDate: Dispatch<SetStateAction<TNCDDataField>>;
    setEffectiveDate: Dispatch<SetStateAction<TNCDDataField>>;
    setBusinessJustification: Dispatch<SetStateAction<string>>;
}






export interface IEditStepProps {
    selectType: TTypeOptionKey;
    geoExtensionAmendment: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
    customerChainAmendment: ICustomerChainAmendmentProps;
    networkChangeDateAmendment: INetworkChangeDateAmendmentProps;
}

export interface IEditStepComponentMap {
    geoExtension: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
    customerChainAmendment: ICustomerChainAmendmentProps;
    networkChangeDateAmendment: INetworkChangeDateAmendmentProps;
}

export type TEditView = {
    [K in TTypeOptionKey]: ComponentType<IEditStepComponentMap[K]>;
};





export interface IReviewStepProps {
    selectType: TTypeOptionKey;
    geoExtensionAmendment: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
    customerChainAmendment: ICustomerChainAmendmentProps;
    networkChangeDateAmendment: INetworkChangeDateAmendmentProps;
}

export interface IReviewStepComponentMap {
    geoExtension: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
    customerChainAmendment: ICustomerChainAmendmentProps;
    networkChangeDateAmendment: INetworkChangeDateAmendmentProps;
}

export type TReviewView = {
    [K in TTypeOptionKey]: ComponentType<IReviewStepComponentMap[K]>;
};