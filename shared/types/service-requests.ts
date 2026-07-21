export interface IServiceRequestType {
    id: number;
    type: string;
}

export type TServiceRequestStatus = "Pending" | "Approved" | "Completed" | "Rejected";

export type TServiceRequestTypeName =
    | "Status Change"
    | "Geo Amendment"
    | "Channel Amendment"
    | "Sourcing Amendment"
    | "Customer Chain Amendment"
    | "NCD Amendment";


export type TApprovalStepRoal =
    | "Network Planner"
    | "Supply Planner"
    | "Distribution Planner"
    | "NCSM"

export type TApprovalStepName =
    | "Network Review"
    | "Production Activities"
    | "Distribution Review"
    | "Final Approval"

export type TApprovalStatus = "Pending" | "Approved" | "Rejected" | "Waiting"

export interface IServiceRequestApproval {
    id: number;
    sr_id: number;
    role: TApprovalStepRoal;
    step_name: TApprovalStepName;
    sequence_order: number;
    assigned_person: string | null;
    approval_status: TApprovalStatus;
    approved_by: string | null;
    business_justification: string;
}

// ── Detail API types (/api/v1/service-requests/detail/{sr_number}) ──────────

export interface ISourcingMatrixEntry {
    cluster_id: number;
    cluster_name: string;
    depot_id: number;
    depot_name: string;
    sourcing_depot_id: number;
    sourcing_depot_name: string;
    is_centralized: boolean;
}

export interface ISourcingMatrix {
    existing: ISourcingMatrixEntry[];
    requested: ISourcingMatrixEntry[];
    added: ISourcingMatrixEntry[];
    removed: ISourcingMatrixEntry[];
    modified: ISourcingMatrixEntry[];
}

export interface IMstnByDepot {
    depot_code: string;
    mstn_percentage: number;
}

// Mirrors ApproverStep in sr-store — kept in sync so shared types don't
// import from src/lib/. TypeScript structural typing makes them compatible.
export interface IApproverStep {
    role: string;
    label: string;
    subLabel: string;
    assignedTo?: string;
    status: "waiting" | "pending" | "approved" | "rejected";
    actedAt?: string;
    rejectionReason?: string;
    approvalComment?: string;
}

export interface IServiceRequestDetail {
    sr_number: string;
    cbu_code: string | null;
    basepack_code: string;
    basepack_name: string;
    brand: string;
    business_group: string;
    bg_short_description: string;
    request_type: string;
    business_justification: string | null;
    raised_by: string;
    created_on: string;
    pending_with: string | null;
    sr_status: TServiceRequestStatus;
    overall_status?: "pending" | "approved" | "rejected";
    sourcing_mode: string | null;
    mstn_by_depot: IMstnByDepot[];
    sourcing_matrix: ISourcingMatrix | null;
    approvers?: IApproverStep[];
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
    approvals: IServiceRequestApproval[] | null;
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


export interface IServiceRequestApprovalPayload {
    action: "approve" | "reject";
    business_justification: string;
}