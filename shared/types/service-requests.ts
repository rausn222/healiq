export interface IServiceRequestType {
    id: number;
    type: string;
}

export type TServiceRequestStatus = "Pending" | "Approved" | "Completed" | "Rejected";

export type ServiceRequestTypeName =
    | "Status Change"
    | "Geo Amendment"
    | "Channel Amendment"
    | "Sourcing Amendment";

export interface IApproval {
  // define fields here when approval object structure is available
}

export interface IServiceRequestData {
    id: number;
    sr_number: string;
    type_id: number;
    sr_type_name: string;
    sr_status: TServiceRequestStatus;
    raised_by: string;
    basepack_code: string;
    cbu_code: string;
    basepack_description: string;
    brand: string;
    small_c: string;
    bg_short_description: string | null;
    business_justification: string;
    total_approvals: number;
    approvals_received: number;
    created_at: string;
    updated_at: string;
    approvals: IApproval[];
}

export interface IServiceRequestMeta{
    total: number;
    page: number;
    size: number;
    pages: number;
}

export interface IServiceRequestsResponse {
    serviceRequests: IServiceRequestData[];
    metaData: IServiceRequestMeta
}


export interface IUseServiceRequestsProps {
    type_id: number | null;
    search: string;
    page: number;
    page_size: number;
}

export interface IServiceRequestTableProps {
    isLoading: boolean;
    serviceRequestsResponse: IServiceRequestsResponse | undefined;
    page: number;
    setPage: (page: number) => void;
}