import { ComponentType } from "react";


export type TTypeOptionKey = "geoExtension" | "channelAmenrment" | "sourcingAmendment";


export interface IAmendmentStep {
    id: number;
    label: string;
    component: ComponentType<any>
}

export interface ICbuInfo {
    cbuCode: string | null;
    materialDescription: string | null;
    brand: string | null;
}

export interface IStepIndicatorProps {
    steps: IAmendmentStep[];
    currentStep: number;
}

export interface IAmendmentRequestPopupProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cbuInfo: ICbuInfo | null;
    clusters: any[];
    selectedGeo: string[];
    selectedDepotKeys: string[];
}


export interface ITypeStepProps{
    selectType: TTypeOptionKey | null;
    selectTypeHandler: (type: TTypeOptionKey) => void
}

export interface ITypeOption {
    id: number;
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
    key: TTypeOptionKey;
}


export interface IEditStepProps {
    selectType: TTypeOptionKey;
    clusters: any[];
    selectedGeo: string[];
    selectedDepotKeys: string[];
}

export type TEditView = Record<TTypeOptionKey, ComponentType<any>>;


export interface IGeoExtensionEditProps {
    clusters: any[];
    selectedGeo: string[];
    selectedDepotKeys: string[];
}