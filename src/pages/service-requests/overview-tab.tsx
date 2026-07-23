import { useMemo } from "react";
import { IServiceRequestDetail } from "@/../shared/types/service-requests";
import { formatDateTime } from "@/utils/paidbible_utils";

interface OverviewTabProps {
    srDetail: IServiceRequestDetail | null;
    approvedApprovals: number;
}

const OverviewTab = ({
    srDetail, approvedApprovals
}: OverviewTabProps) => {
    
    const maxApprovals = 4;
    const approvalProgress = useMemo(() => Math.min((approvedApprovals / maxApprovals) * 100, 100), [approvedApprovals]);


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Request Summary</h2>
                <span className="flex items-center gap-2.5">
                    <span className="text-sm text-muted-foreground" data-testid="text-approval-progress">
                        {approvedApprovals}/{4} approved
                    </span>
                    <div className="w-28 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] rounded-full transition-all"
                            style={{ width: `${approvalProgress}%` }}
                        />
                    </div>
                </span>
            </div>
            <div className="space-y-4"></div>
            <div className="grid grid-cols-2 gap-5">
                <div className="rounded-xl border bg-white shadow-sm px-5 py-4 divide-y divide-border/60">
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">CBU Code</span>
                        <span className="flex-1 text-sm font-medium text-foreground">
                            <span className="font-mono">{srDetail?.cbu_code ?? ""}</span>
                        </span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">CBU Description</span>
                        <span className="flex-1 text-sm font-medium text-foreground"></span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Basepack Name</span>
                        <span className="flex-1 text-sm font-medium text-foreground">{srDetail?.basepack_name ?? ""}</span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Brand</span>
                        <span className="flex-1 text-sm font-medium text-foreground">{srDetail?.brand ?? ""}</span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Business Group</span>
                        <span className="flex-1 text-sm font-medium text-foreground">{srDetail?.business_group ?? ""}</span>
                    </div>
                </div>
                <div className="rounded-xl border bg-white shadow-sm px-5 py-4 divide-y divide-border/60">
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Raised By</span>
                        <span className="flex-1 text-sm font-medium text-foreground">
                            <span className="font-mono">{srDetail?.raised_by ?? ""}</span>
                        </span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Created On</span>
                        <span className="flex-1 text-sm font-medium text-foreground">
                            <span className="font-mono">{(srDetail?.created_on && formatDateTime(srDetail?.created_on) )?? ""}</span>
                        </span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Effective Date</span>
                        <span className="flex-1 text-sm font-medium text-foreground"></span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Pending With</span>
                        <span className="flex-1 text-sm font-medium text-foreground">
                            <div>
                                <div className="font-medium"></div>
                                <div className="text-xs text-muted-foreground mt-0.5"></div>
                            </div>
                        </span>
                    </div>
                    <div className="flex items-start gap-3 py-3 min-w-0 border-b last:border-b-0">
                        <span className="w-40 flex-shrink-0 text-sm text-muted-foreground pt-0.5">Business Justification</span>
                        <span className="flex-1 text-sm font-medium text-foreground">{srDetail?.business_justification ?? ""}</span>
                    </div>
                </div>
            </div>
            <div>
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Change Details</h2>
            </div>
        </div>
    )
}

export default OverviewTab;