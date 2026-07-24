import {FC} from "react";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import {DateInput} from "@/components/ui/date-input";
import { INetworkChangeDateAmendmentProps } from "@/../shared/types/amendment-request";
import { formatDateForInput } from "@/utils/paidbible_utils";
import { APPROVAL_CHAIN } from "@/constants/amendment-request";

const NetworkChangeDateAmendmentReview: FC<INetworkChangeDateAmendmentProps> = ({
    currentNetworkChangeDate, requestedNCDate, 
    clearanceNote, businessJustification,
    effectiveDate,
    setBusinessJustification, setEffectiveDate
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
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">MSTN Clearance Note</p>
                            <p className="text-xs bg-white border rounded-md px-3 py-2">{clearanceNote}</p>
                        </div>
                    </div>
                </div>
                <div className="space-y-1.5">
                    <Label className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium">
                        Business Justification <span className="text-red-500">*</span>
                    </Label>
                    <Textarea 
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm resize-none text-sm"
                        placeholder="Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
                        rows={3}
                        value={businessJustification}
                        onChange={(e) => setBusinessJustification(e.target.value)}
                    />
                </div>
                <div className="space-y-1.5">
                    <Label className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium">
                        Effective Date <span className="text-red-500">*</span>
                    </Label>
                    <DateInput 
                        value={formatDateForInput(effectiveDate)}
                        className="h-9 w-full max-w-[220px] rounded-md border border-input bg-background px-3 text-sm"
                        onChange={(e)=>setEffectiveDate(e.target.value)}
                        min={formatDateForInput(tomorrow)}
                    />
                    <p className="text-xs text-muted-foreground">Must be a future date. The Supply Planner may adjust this during feasibility review.</p>
                </div>
                <div className="rounded-lg border bg-muted/20 px-4 py-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Approval Chain</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {(APPROVAL_CHAIN ?? []).map((item, idx)=>(
                            <div key={item} className="flex items-center gap-1.5">
                                <span className="text-xs bg-white border rounded-full px-2.5 py-0.5 font-medium">{item}</span>
                                {(idx+1 !== APPROVAL_CHAIN.length) && (
                                    <span className="text-muted-foreground text-xs">→</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default NetworkChangeDateAmendmentReview;