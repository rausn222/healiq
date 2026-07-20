import { useMemo } from "react";
import { IServiceRequestDetail } from "@/../shared/types/service-requests";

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
        </div>
    )
}

export default OverviewTab;