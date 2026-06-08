import { CheckCircle2, CircleX, Clock, XCircle, CircleCheck } from "lucide-react";
import { Status } from "@/../shared/types/service-requests";
import { pending, approved } from "@/constants/service-requests";


export const MstnBadge = ({ status }: Readonly<{ status: "Yes" | "No" }>) => {
    return status === "Yes" ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Yes
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-red-50 text-red-600 border-red-200">
            <XCircle className="h-3 w-3" /> No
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
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
            {status}
        </span>
    );
}


export const MatStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, { cls: string; icon: JSX.Element }> = {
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



export const StatusIcon = ({ status }: Readonly<{ status: Status }>) => {
    if (status === pending) return <Clock className="h-3 w-3" />;
    if (status === approved) return <CircleCheck className="h-3 w-3" />;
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



export const BpStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, string> = {
        "Draft": "bg-slate-50 text-slate-600 border-slate-300",
        "Active": "bg-emerald-50 text-emerald-700 border-emerald-200",
        "Delisted": "bg-red-50 text-red-700 border-red-200",
        "Stock Base Delisted": "bg-orange-50 text-orange-700 border-orange-200",
        "Seasonal Pack": "bg-violet-50 text-violet-700 border-violet-200",
        "Inactive": "bg-slate-100 text-slate-600 border-slate-300",
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${map[status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
            {status}
        </span>
    );
}