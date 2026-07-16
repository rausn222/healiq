import {ServiceRequestTypeName, TServiceRequestStatus} from "@/../shared/types/service-requests";


export const typeBadgeClasses: Record<ServiceRequestTypeName, string> = {
    "Geo Amendment": "bg-emerald-100 text-emerald-700 border-emerald-300",
    "Status Change": "bg-blue-100 text-blue-700 border-blue-300",
    "Sourcing Amendment": "bg-amber-100 text-amber-700 border-amber-300",
    "Channel Amendment": "bg-violet-100 text-violet-700 border-violet-300",
};


export const statusBadgeClasses: Record<TServiceRequestStatus, string> = {
    "Pending": "bg-amber-50 text-amber-700 border-amber-300",
    "Approved": "bg-emerald-50 text-emerald-700 border-emerald-300",
    "Completed": "bg-emerald-50 text-emerald-700 border-emerald-300",
    "Rejected": "bg-red-50 text-red-700 border-red-300",
};

