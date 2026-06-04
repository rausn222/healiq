import {RequestType, Status, StatusButton} from "@/../shared/types/service-requests";

export const geoExtension = "Geo Extension";
export const statusChange = "Status Change";
export const sourcingAmendment = "Sourcing Amendment";
export const channelExtension = "Channel Extension";

export const pending = "pending";
export const approved = "approved";
export const rejected = "rejected";

export const requestTypes: RequestType[] = [
    geoExtension,
    statusChange,
    sourcingAmendment,
    channelExtension,
];

export const typeBadgeClasses: Record<RequestType, string> = {
    [geoExtension]: "bg-emerald-100 text-emerald-700 border-emerald-300",
    [statusChange]: "bg-blue-100 text-blue-700 border-blue-300",
    [sourcingAmendment]: "bg-amber-100 text-amber-700 border-amber-300",
    [channelExtension]: "bg-violet-100 text-violet-700 border-violet-300",
};

export const statusBadgeClasses: Record<Status, string> = {
    [pending]: "bg-amber-50 text-amber-700 border-amber-300",
    [approved]: "bg-emerald-50 text-emerald-700 border-emerald-300",
    [rejected]: "bg-red-50 text-red-700 border-red-300",
};


export const statusButtons: StatusButton[] = [
    {
        name: "Pending",
        key: "pending",
        testId: "stat-pending-requests",
        className: "bg-amber-50 border-amber-200 text-amber-700",
        active: "bg-amber-50 border-amber-200 text-amber-700 ring-2 ring-amber-400",
    },
    {
        name: "Approved",
        key: "approved",
        testId: "stat-approved-requests",
        className: "bg-emerald-50 border-emerald-200 text-emerald-700",
        active:
        "bg-emerald-50 border-emerald-200 text-emerald-700 ring-2 ring-emerald-400",
    },
    {
        name: "Rejected",
        key: "rejected",
        testId: "stat-approved-requests",
        className: "bg-red-50 border-red-200 text-red-700",
        active: "bg-red-50 border-red-200 text-red-700 ring-2 ring-red-400",
    },
];