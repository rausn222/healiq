import React from "react";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    getAuditActionDescription,
    getRelativeTime,
    renderPresentableValue,
} from "./auditHelpers";

interface AuditTrailTabProps {
    auditLogs: any[];
    auditLoading: boolean;
}

// Avatar colours cycle per first initial
const AVATAR_COLOURS = [
    "from-blue-500 to-blue-700",
    "from-violet-500 to-violet-700",
    "from-emerald-500 to-emerald-700",
    "from-rose-500 to-rose-700",
    "from-amber-500 to-amber-600",
    "from-cyan-500 to-cyan-700",
];

function avatarGradient(name: string | null) {
    if (!name) return "from-slate-400 to-slate-600";
    const code = name.charCodeAt(0) % AVATAR_COLOURS.length;
    return AVATAR_COLOURS[code];
}

// Whether a raw value is "complex" (renders as a table) vs a simple scalar
function tryParsePythonStyle(value: string): boolean {
    try {
        const jsonString = value
            .replace(/'/g, '"')
            .replace(/\bTrue\b/g, "true")
            .replace(/\bFalse\b/g, "false")
            .replace(/\bNone\b/g, "null");
        JSON.parse(jsonString);
        return true;
    } catch {
        return false;
    }
}

function isComplexValue(value: any): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === "object") return true;
    if (typeof value === "string" && (value.startsWith("[") || value.startsWith("{"))) {
        try {
            JSON.parse(value);
            return true;
        } catch {
            // Also detect Python-style dict/list strings (single quotes)
            return tryParsePythonStyle(value);
        }
    }
    return false;
}

export const AuditTrailTab: React.FC<AuditTrailTabProps> = ({
    auditLogs,
    auditLoading,
}) => {
    const getInitials = (ownerName: string | null) => {
        if (!ownerName) return "SYS";
        const parts = ownerName.split(",").map((p) => p.trim());
        return parts.map((p) => p[0]?.toUpperCase()).join("").slice(0, 2);
    };

    const getOwnerDisplay = (ownerName: string | null) =>
        ownerName ?? "System";

    const getCellValue = (change: any, side: "from" | "to"): React.ReactNode => {
        const isAdded = change.type.includes("added");
        const isRemoved = change.type.includes("removed");
        const raw = side === "from" ? change.old_value : change.new_value;
        const suppress = side === "from" ? isAdded : isRemoved;
        if (suppress || raw == null) {
            return <span className="text-muted-foreground/50 text-xs italic">—</span>;
        }
        return renderPresentableValue(raw);
    };

    return (
        <Card className="shadow-none">
            <CardHeader className="pb-2 px-5 pt-5">
                <h3 className="text-sm font-semibold tracking-tight">Audit Trail</h3>
            </CardHeader>
            <CardContent className="px-0 pb-0">
                {auditLoading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
                    </div>
                )}
                {!auditLoading && auditLogs.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-12">
                        No audit logs available
                    </p>
                )}

                {!auditLoading && auditLogs.length > 0 && (
                    <div className="divide-y divide-border/60">
                        {auditLogs.map((log) => (
                            <div key={log.timestamp} className="px-5 py-5">

                                {/* ── Entry header ──────────────────────────── */}
                                <div className="flex items-center gap-3 mb-4">
                                    <div
                                        className={`h-9 w-9 rounded-full bg-gradient-to-br ${avatarGradient(log.owner_name)} text-white flex items-center justify-center text-[11px] font-bold flex-shrink-0 shadow-sm`}
                                    >
                                        {getInitials(log.owner_name)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="font-semibold text-sm text-foreground">
                                            {getOwnerDisplay(log.owner_name)}
                                        </span>
                                        <span className="text-xs text-muted-foreground ml-2">
                                            {getRelativeTime(log.timestamp)}
                                        </span>
                                    </div>
                                </div>

                                {/* ── Changes ───────────────────────────────── */}
                                <div className="ml-12 space-y-5">
                                    {log.changes?.map((change: any, i: number) => {
                                        const fromRaw = change.old_value;
                                        const toRaw = change.new_value;
                                        const complex = isComplexValue(fromRaw) || isComplexValue(toRaw);

                                        return (
                                            <div key={`${log.timestamp}-${change.audit_id ?? i}`}>
                                                {/* Action label */}
                                                <p className="text-xs font-semibold text-foreground mb-2">
                                                    {getAuditActionDescription(change.type)}
                                                </p>

                                                {complex ? (
                                                    /* Side-by-side tables for complex data */
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div className="min-w-0">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-500 mb-1.5">
                                                                From
                                                            </p>
                                                            {getCellValue(change, "from")}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 mb-1.5">
                                                                To
                                                            </p>
                                                            {getCellValue(change, "to")}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    /* Inline pill for simple scalar changes */
                                                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                                        <span className="rounded bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 font-mono">
                                                            {getCellValue(change, "from")}
                                                        </span>
                                                        <span className="text-muted-foreground">→</span>
                                                        <span className="rounded bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 font-mono">
                                                            {getCellValue(change, "to")}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
