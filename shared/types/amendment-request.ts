import { ComponentType } from "react";

export type TTypeOptionKey =
  | "geoExtension"
  | "channelAmendment"
  | "sourcingAmendment";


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
}

export interface IGeoAmemdClusterDom extends IAmendCluster {
    status: string;
    isCurrent: boolean;
    isAdded: boolean;
    isPartial: boolean;
    isRemoved: boolean;
    isPreSelected: boolean;
    isChecked: boolean;
    isAllDepotChecked: boolean;
    depots: IGeoAmemdDepotDom [];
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
}

export interface IAmendmentRequestPopupProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cbuInfo: ICbuInfoProps | null;
    clusters: IAmendCluster[] | null;
    selectedGeo: string[] | null;
    selectedDepotKeys:  string[] | null;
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
}


export interface ITypeOption {
    id: number;
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
    key: TTypeOptionKey;
}


export interface IGeoExtensionProps {
    clusterDom: IGeoAmemdClusterDom[] | null;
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
    geoCheckHandler: (checked: boolean, geo: string) => void;
    depoCheckHandler: (checked: boolean, depot: string) => void;
    allDepotCheckHandler: (checked: boolean, geo: string) => void;
}

export interface IChannelAmendmentProps {}

export interface ISourcingAmendmentProps {}

export interface IEditStepProps {
    selectType: TTypeOptionKey;
    geoExtensionAmendment: IGeoExtensionProps
}

export interface IEditStepComponentMap {
    geoExtension: IGeoExtensionProps;
    channelAmendment: IChannelAmendmentProps;
    sourcingAmendment: ISourcingAmendmentProps;
}


export type TEditView = {
    [K in TTypeOptionKey]: ComponentType<IEditStepComponentMap[K]>;
};
