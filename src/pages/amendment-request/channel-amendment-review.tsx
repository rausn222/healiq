import {FC} from "react";
import {IChannelAmendmentProps} from "@/../shared/types/amendment-request";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";

const ChannelAmendmentReview: FC<IChannelAmendmentProps> = ({channelReviewDom, businessJustification, setBusinessJustification}) => {

    return (
        <div  className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
            <div className="space-y-4">

                <div className="rounded-xl border bg-muted/10 p-4 space-y-3 max-h-[275px] overflow-y-auto">
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Changes Requested</p>
                    <div className="space-y-2 text-sm">
                        {(channelReviewDom ?? []).map((item)=>(
                            <div className="rounded-lg border border-blue-200 bg-blue-50/30 px-3 py-2.5 space-y-1.5" key={item?.cluster ?? ""}>
                                <p className="text-xs font-semibold text-slate-700">{(item?.cluster ?? "").toUpperCase()}</p>
                                {(item.existingChannels ?? []).length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                       {item.existingChannels.map((existItem: any)=>(
                                            <div className="whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs bg-blue-100 text-blue-700 border border-blue-200 text-xs font-normal" key={existItem}>{existItem ?? ""}</div>
                                       ))} 
                                    </div>
                                )}
                                {(item.addedChannels ?? []).length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                        {item.addedChannels.map((addedItem: any)=>(
                                            <div className="whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-normal" key={addedItem}>{addedItem ?? ""}</div>
                                       ))}
                                    </div>
                                )}
                                {(item.removedChannels ?? []).length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                        {item.removedChannels.map((removedItem: any)=>(
                                            <div className="whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs bg-red-100 text-red-700 border border-red-300 text-xs font-normal" key={removedItem}>{removedItem ?? ""}</div>
                                       ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        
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
                        <span className="flex items-center gap-1.5">
                            <span className="text-xs bg-white border rounded-full px-2.5 py-0.5 font-medium">Network Planner</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChannelAmendmentReview;