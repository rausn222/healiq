import React from "react";
import { Loader2 } from "lucide-react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import {
    getAuditActionDescription,
    getRelativeTime,
    renderPresentableValue,
} from "./auditHelpers";

interface AuditTrailTabProps {
    auditLogs: any[];
    auditLoading: boolean;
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

    const getOwnerDisplay = (ownerName: string | null) => {
        if (!ownerName) return "System";
        return ownerName;
    };

    const renderChangeDetails = (change: any) => {
        if (change.type.includes("added")) {
            return (
                <div className="text-[13px] text-muted-foreground leading-relaxed break-all">
                    <strong>Added:</strong> {renderPresentableValue(change.new_value)}
                </div>
            );
        }
        if (change.type.includes("removed")) {
            return (
                <div className="text-[13px] text-muted-foreground leading-relaxed break-all">
                    <strong>Removed:</strong> {renderPresentableValue(change.old_value)}
                </div>
            );
        } else {
            return (
                <div className="text-[13px] text-muted-foreground leading-relaxed break-all">
                    <strong>From:</strong> {renderPresentableValue(change.old_value)} →{" "}
                    <strong>To:</strong> {renderPresentableValue(change.new_value)}
                </div>
            );
        }
    };

    return (
        <Card>
            <CardHeader className="pb-3">
                <h3 className="text-sm font-semibold">Audit Trail</h3>
            </CardHeader>
            <CardContent>
                {auditLoading && (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                )}
                {!auditLoading && auditLogs.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                        No audit logs available
                    </p>
                )}
                {!auditLoading && auditLogs.length > 0 && (
                    <div className="space-y-6">
                        {auditLogs.map((log) => (
                            <div key={log.timestamp} className="border-b pb-6 last:border-b-0">
                                {/* Header with user info and timestamp */}
                                <div className="flex gap-4 mb-4">
                                    <div className="h-10 w-10 flex-shrink-0 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                                        {getInitials(log.owner_name)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm">
                                            {getOwnerDisplay(log.owner_name)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {getRelativeTime(log.timestamp)}
                                        </p>
                                    </div>
                                </div>
                                {/* Changes list */}
                                <div className="ml-14 space-y-3">
                                    {log.changes?.map((change: any) => (
                                        <div
                                            key={`${log.timestamp}-${change.audit_id}`}
                                            className="space-y-2"
                                        >
                                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                                {getAuditActionDescription(change.type)}
                                            </p>
                                            {(change.old_value || change.new_value) &&
                                                renderChangeDetails(change)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
