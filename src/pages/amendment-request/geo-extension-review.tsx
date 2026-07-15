import {FC, useCallback} from "react";
import {IGeoExtensionProps} from "@/../shared/types/amendment-request";
import {GEO_REVIEW_SECTION, GEO_EXTENSION_REVIEW_INDICATOR} from "@/constants/amendment-request";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";

import clsx from "clsx";

const GeoExtensionReview: FC<IGeoExtensionProps> = ({clusterReviewDom, businessJustification, setBusinessJustification}) => {

    const reviewDomGenerator = useCallback((key: string)=>{
        if (key === "existing"){
            return (clusterReviewDom ?? []).filter((cluster) => cluster.isExist).map((cluster) => ({
                ...cluster,
                depots: (cluster?.depots ?? []).filter((depot) => depot.isExist && !depot.isRemoved),
            })).filter(({ depots }) => depots.length > 0);

        }
        if (key === "added"){
            return (clusterReviewDom ?? []).filter((cluster)=> (cluster.isExist && cluster.addedDepotCount > 0) || cluster.isAdded).map((cluster)=>({
                ...cluster,
                depots: (cluster?.depots ?? []).filter((depot) => depot.isAdded)
            }))
        }
        if (key === "removed"){
            return (clusterReviewDom ?? []).filter((cluster)=> (cluster.isExist && cluster.removedDepotCount > 0) || cluster.isRemoved).map((cluster)=>({
                ...cluster,
                depots: (cluster?.depots ?? []).filter((depot) => depot.isRemoved)
            }))
        }
        return [];

    },[clusterReviewDom])

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1 -mr-1">
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground py-2 border-b">
                    {(GEO_EXTENSION_REVIEW_INDICATOR ?? []).map((item)=>(
                        <span className="flex items-center gap-1.5" key={item.label}>
                            <span className={`w-3 h-3 rounded-full ${item.bgColor} inline-block shrink-0`} />
                            {item.label}
                        </span>
                    ))}
                </div>
                <div className="rounded-xl border bg-muted/10 p-4 space-y-3 max-h-[275px] overflow-y-auto">
                    <p className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wide">Changes Requested</p>
                    {(GEO_REVIEW_SECTION ?? []).map((section)=>{
                        const reviewDom = reviewDomGenerator(section.key);
                        if(reviewDom.length === 0) return null;
                        return(
                            <div className="space-y-3 text-sm" key={section.key}>
                                <p className="text-xs font-semibold text-muted-foreground mb-1">{section.title}</p>
                                <table className="w-full text-sm table-fixed">
                                    <thead>
                                        <tr>
                                            <td className="text-xs text-muted-foreground text-left w-[220px] pb-2">Geography</td>
                                            <td className="text-xs text-muted-foreground text-left pb-2">Depots</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(reviewDom ?? []).map((dom)=>(
                                            <tr key={dom.id} className="align-top">
                                                <td className="py-1 align-top">
                                                    <div className={clsx(
                                                        "w-fit whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs text-xs font-normal",
                                                        dom.isExist && "bg-blue-100 text-blue-700 border border-blue-300",
                                                        dom.isAdded && "bg-emerald-100 text-emerald-700 border border-emerald-300",
                                                        dom.isRemoved && "bg-red-100 text-red-700 border border-red-300",
                                                    )}>{dom?.geoName ?? null}</div>
                                                </td>
                                                <td className="py-1 align-top">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {(dom?.depots ?? []).map((depot)=>(
                                                            <div 
                                                                key={depot.depotId}
                                                                className={clsx(
                                                                    "whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate shadow-xs text-xs font-normal",
                                                                    depot.isExist &&  "bg-blue-100 text-blue-700 border border-blue-300",
                                                                    depot.isAdded && "bg-emerald-100 text-emerald-700 border border-emerald-300",
                                                                    depot.isRemoved && "bg-red-100 text-red-700 border border-red-300",
                                                                )}
                                                            >{depot?.depotName ?? null}</div>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    })}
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

export default GeoExtensionReview;