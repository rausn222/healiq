import { GitCommit, ArrowRightLeft, Globe, Waypoints, Shuffle } from "lucide-react";

export const BpStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, string> = {
        "Draft":               "bg-slate-100 text-slate-600 border-slate-200",
        "Active Pack":         "bg-emerald-50 text-emerald-700 border-emerald-200",
        "Delisted Packs":      "bg-red-50 text-red-700 border-red-200",
        "Stock Base Delisted": "bg-orange-50 text-orange-700 border-orange-200",
        "Seasonal Pack":       "bg-violet-50 text-violet-700 border-violet-200",
        "Inactive Pack":       "bg-slate-100 text-slate-500 border-slate-200",
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${map[status] ?? "bg-slate-100 text-slate-600 border-slate-200"}`}>
            {status}
        </span>
    );
}

export const NwStatusBadge = ({ status }: Readonly<{ status: string }>) => {
    const map: Record<string, string> = {
        "Draft":                       "bg-slate-100 text-slate-600",
        "Active":                      "bg-emerald-100 text-emerald-700",
        "Pricing Updated":             "bg-blue-100 text-blue-700",
        "Production Started":          "bg-amber-100 text-amber-700",
        "FTR Approved":                "bg-cyan-100 text-cyan-700",
        "Stock Movement Initiated":    "bg-violet-100 text-violet-700",
        "Network transition complete": "bg-emerald-100 text-emerald-800",
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
            {status}
        </span>
    );
}

export const SrTypeBadge = ({ srType }: Readonly<{ srType: string }>) => {
    const map: Record<string, { label: string; cls: string; icon: JSX.Element }> = {
        "basepack-status-change": { label: "Status Change",     cls: "bg-blue-50 text-blue-700 border-blue-200",       icon: <ArrowRightLeft className="h-3 w-3" /> },
        "geo-extension":          { label: "Geo Extension",     cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <Globe className="h-3 w-3" /> },
        "channel-extension":      { label: "Channel Extension", cls: "bg-violet-50 text-violet-700 border-violet-200",  icon: <Waypoints className="h-3 w-3" /> },
        "sourcing-amendment":     { label: "Sourcing Amend.",   cls: "bg-amber-50 text-amber-700 border-amber-200",     icon: <Shuffle className="h-3 w-3" /> },
    };
    const s = map[srType] ?? { label: srType, cls: "bg-slate-50 text-slate-600 border-slate-200", icon: <GitCommit className="h-3 w-3" /> };
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>
            {s.icon} {s.label}
        </span>
    );
}