import {
    GitCommit, ArrowRightLeft, Globe, Waypoints, Shuffle,
    CheckCircle2, XCircle, Clock, CircleCheck, CircleX
} from "lucide-react";
import {type TMatStatus} from "@/../shared/types/overview";
import clsx from "clsx";
import { NO_LABEL, YES_LABEL } from "@/lib/constants";


export const MstnBadge = ({ status }: Readonly<{ status: string | boolean }>) => {
    let value;

    if (typeof status === "boolean") {
        value = status ? "Yes" : "No";
    } else if (typeof status === "string") {
        value = status.startsWith("Y") ? "Yes" : "No";
    } else {
        value = "No";
    }

    
    return (value === "Yes") ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> {YES_LABEL}
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-red-50 text-red-600 border-red-200">
            <XCircle className="h-3 w-3" /> {NO_LABEL}
        </span>
    );
}



export const MatStatusBadge = ({ status }: Readonly<{ status: TMatStatus }>) => {
    const map: Record<TMatStatus, { cls: string; icon: JSX.Element }> = {
        "OK": { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <CheckCircle2 className="h-3 w-3" /> },
        "Issue": { cls: "bg-red-50 text-red-700 border-red-200", icon: <XCircle className="h-3 w-3" /> },
        "In Progress": { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: <Clock className="h-3 w-3" /> },
    };
    const s = map[status] ?? map["In Progress"];
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>
            {s.icon} {status}
        </span>
    );
}

export const YNBadge = ({ val }: Readonly<{ val: string }>) => {
    return (
        <span
            className={clsx(
                "inline-block w-7 text-center text-xs font-semibold rounded px-1 py-0.5",
                val === "Y" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
            )}
        >
            {val}
        </span>
    );
}

export const BpStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, string> = {
        "Draft": "bg-slate-100 text-slate-600 border-slate-200",
        "Active Pack": "bg-emerald-50 text-emerald-700 border-emerald-200",
        "Delisted Packs": "bg-red-50 text-red-700 border-red-200",
        "Stock Base Delisted": "bg-orange-50 text-orange-700 border-orange-200",
        "Seasonal Pack": "bg-violet-50 text-violet-700 border-violet-200",
        "Inactive Pack": "bg-slate-100 text-slate-500 border-slate-200",
    };
    return (
        <span
            className={clsx(
                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border",
                map[status] ?? "bg-slate-100 text-slate-600 border-slate-200"
            )}
        >
            {status}
        </span>
    );
}

export const NwStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, string> = {
        "Draft": "bg-slate-100 text-slate-600",
        "Active": "bg-emerald-100 text-emerald-700",
        "Pricing Updated": "bg-blue-100 text-blue-700",
        "Production Started": "bg-amber-100 text-amber-700",
        "FTR Approved": "bg-cyan-100 text-cyan-700",
        "Stock Movement Initiated": "bg-violet-100 text-violet-700",
        "Network Transition Complete": "bg-emerald-100 text-emerald-800",
    };
    return (
        <span
            className={clsx(
                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap",
                map[status] ?? "bg-slate-100 text-slate-600"
            )}
        >
            {status}
        </span>
    );
}

export const SrTypeBadge = ({ srType }: Readonly<{ srType: string }>) => {
    const map: Record<string, { label: string; cls: string; icon: JSX.Element }> = {
        "basepack-status-change": { label: "Status Change", cls: "bg-blue-50 text-blue-700 border-blue-200", icon: <ArrowRightLeft className="h-3 w-3" /> },
        "geo-extension": { label: "Geo Extension", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <Globe className="h-3 w-3" /> },
        "channel-extension": { label: "Channel Extension", cls: "bg-violet-50 text-violet-700 border-violet-200", icon: <Waypoints className="h-3 w-3" /> },
        "sourcing-amendment": { label: "Sourcing Amend.", cls: "bg-amber-50 text-amber-700 border-amber-200", icon: <Shuffle className="h-3 w-3" /> },
    };
    const s = map[srType] ?? { label: srType, cls: "bg-slate-50 text-slate-600 border-slate-200", icon: <GitCommit className="h-3 w-3" /> };
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>
            {s.icon} {s.label}
        </span>
    );
}



export const StatusIcon = ({ status }: Readonly<{ status: string }>) => {
    if (status.toLowerCase() === "pending") return <Clock className="h-3 w-3" />;
    if (status.toLowerCase() === "approved") return <CircleCheck className="h-3 w-3" />;
    if (status.toLowerCase() === "completed") return <CircleCheck className="h-3 w-3" />;
    return <CircleX className="h-3 w-3" />;
}


export const MSTNIconBadge = ({ label, tone }: Readonly<{ label: string; tone?: "good" | "bad" }>) => {
    const cls = tone === "bad" ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-700 border-emerald-200";
    const Icon = tone === "bad" ? CircleX : CircleCheck;
    return (
        <span
            className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${cls}`}
        >
            <Icon className="h-2.5 w-2.5" />
            {label}
        </span>
    );
}


export function SrStatusBadge({ status }: { readonly status: "Pending" | "Approved" | "Rejected" | "Completed" }) {
    const map = {
        Pending:  "bg-amber-50 text-amber-700 border-amber-300",
        Approved: "bg-emerald-50 text-emerald-700 border-emerald-300",
        Completed: "bg-emerald-50 text-emerald-700 border-emerald-300",
        Rejected: "bg-red-50 text-red-700 border-red-300",
    };
    const icons = {
        Pending:  <Clock className="h-3 w-3" />,
        Approved: <CheckCircle2 className="h-3 w-3" />,
        Completed: <CheckCircle2 className="h-3 w-3" />,
        Rejected: <XCircle className="h-3 w-3" />,
    };
    return (
        <span className={clsx(
            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
            map[status]
        )}>
            {icons[status]} {status}
        </span>
    );
}