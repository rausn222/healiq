import {FC} from "react";
import { INetworkChangeDateAmendmentProps } from "@/../shared/types/amendment-request";
import ApprovalChain from "./approval-chain";
import {BusinessJustificationReview} from "./business-justification";

const NetworkChangeDateAmendmentReview: FC<INetworkChangeDateAmendmentProps> = ({
    currentNetworkChangeDate, requestedNCDate,
    clearanceNote,
    businessJustification,
    effectiveDate,
}) => {

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-4">
                <div className="rounded-xl border bg-muted/10 p-4 space-y-3">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Changes Requested</p>
                    <div className="space-y-3 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Current Network Change Date</p>
                                <div className="inline-flex items-center whitespace-nowrap rounded-md border border-blue-300 bg-blue-100 px-2.5 py-0.5 text-xs font-mono text-blue-700">{currentNetworkChangeDate}</div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Requested Network Change Date</p>
                                <div className="inline-flex items-center whitespace-nowrap rounded-md border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-mono text-amber-700">{requestedNCDate as string}</div>
                            </div>
                        </div>
                    </div>
                </div>
                {/* MSTN Clearance Note */}
                <div className="rounded-xl border bg-muted/10 p-3 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">MSTN Clearance Note</p>
                    <p className="text-sm text-slate-700">{clearanceNote ?? "-"}</p>
                </div>

                <BusinessJustificationReview
                    effectiveDate={effectiveDate}
                    businessJustification={businessJustification}
                />
                <ApprovalChain />
            </div>
        </div>
    );
}

export default NetworkChangeDateAmendmentReview;