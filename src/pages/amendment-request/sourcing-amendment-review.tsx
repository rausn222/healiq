import {FC} from "react";
import {ISourcingAmendmentProps} from "@/../shared/types/amendment-request";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import { APPROVAL_CHAIN } from "@/constants/amendment-request";
import clsx from "clsx";

const SourcingAmendmentReview: FC<ISourcingAmendmentProps> = ({
    sourcingReviewDom, businessJustification, setBusinessJustification
}) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-4">
                <div className="rounded-xl border bg-muted/10 p-4 space-y-3 max-h-[275px] overflow-y-auto">
                    <p className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wide">Changes Requested</p>
                    <div className="max-h-[420px] overflow-auto">
                        <table className="min-w-full text-xs border-separate border-spacing-0">
                            <thead className="sticky top-0 z-30 bg-white shadow-sm">
                                <tr className="border-b bg-muted/50">
                                    <th className="text-left py-2 px-3 font-medium text-xs">
                                        Geography
                                    </th>

                                    <th className="text-left py-2 px-3 font-medium text-xs">
                                        Selected DC
                                    </th>

                                    <th className="text-left py-2 px-3 font-medium text-xs">
                                        Sourcing DC
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {(sourcingReviewDom ?? []).map((dom, idx)=>(
                                    <tr key={`${dom?.geoName ?? ""}${idx+1}`}>
                                        <td className="py-2 px-3 text-xs font-medium whitespace-nowrap align-middle">
                                            <div className={clsx(
                                                "whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs",
                                                dom?.isCentralized 
                                                    ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                                                    : "bg-blue-100 text-blue-700 border border-blue-300 text-xs font-normal" 
                                                    
                                            )}>{dom?.geoName ?? ""}</div>
                                        </td>
                                        <td className="py-2 px-3 text-xs font-medium whitespace-nowrap align-middle">
                                            {dom?.depotId ?? ""}
                                        </td>
                                        <td className="py-2 px-3 text-xs font-medium whitespace-nowrap align-middle">
                                            {dom?.sourcingDepotId ?? ""}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
    )
}

export default SourcingAmendmentReview;