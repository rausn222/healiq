export interface ICbuRecord {
    id: string;
    cbuCode?: string;
    materialDescription?: string;
    networkStatus?: string;
    geography?: string[];
    depots?: string[] | string;
    depot?: string[] | string;
    channel?: string[];
    mstnPercentage?: number;
    mstnByDepot?: Record<string, number>;
    slobRisk?: boolean;
    priceActive?: boolean;
    startDate?: string;
    endDate?: string;
    priceUpdatedAt?: string;
}

export interface ApproverRecord {
    status: "waiting" | "pending" | "approved" | "rejected";
}

export interface ILinkedSr {
    id: string;
    srType: string;
    status: "pending" | "approved" | "rejected";
    targetStatus?: string;
    requestedValue?: string;
    cbuCode?: string;
    cbuId?: string;
    raisedBy: string;
    approvers?: ApproverRecord[];
}

export interface IBasepakDetails {
    basepackCode: string;
    basepackName: string;
    brand?: string;
    bg?: string;
    salesCategory?: string;
    format?: string;
    networkPlanner?: string;
    derivedStatus: string;
    effectiveStatus: string;
    hasOverride: boolean;
    mstnCoverage?: number;
    slobRisk: boolean;
    priceInactiveTrigger: boolean;
    activationDate?: string;
    inactiveDate?: string;
    delistDate?: string;
    cbuCount: number;
}

export interface IStatusHistoryEntry {
    id: string;
    bpCode: string;
    fromStatus: string;
    toStatus: string;
    effectiveDate?: string;
    srId?: string;
    actionedBy?: string;
    notes?: string;
    createdAt?: string;
}



export interface IBasepakProfileOverview extends IBasepakDetails {
  cbus: ICbuRecord[];
  linkedSrs: ILinkedSr[];
}
