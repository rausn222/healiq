import {FC, memo} from "react";
import {IGeoExtensionProps, IGeoAmemdClusterDom, IGeoAmemdDepotDom} from "@/../shared/types/amendment-request";
import {GEO_EXTENSION_INDICATOR} from "@/constants/amendment-request";
import { Checkbox } from "@/components/ui/checkbox";
import clsx from "clsx";

interface IGeoExtensionRowProps extends IGeoAmemdClusterDom {
    className: string | null;
    geoCheckHandler: (checked: boolean, geo: string) => void;
    depoCheckHandler: (checked: boolean, depot: string) => void;
    allDepotCheckHandler: (checked: boolean, geo: string) => void;
}

interface IGeoExtensionDepotRowProps extends IGeoAmemdDepotDom {
    isPreSelectedGeo: boolean;
    isCheckedGeo: boolean;
    depotCount: number;
    depoCheckHandler: (checked: boolean, depot: string) => void;
}


const GeoExtensionDepotRow: FC<IGeoExtensionDepotRowProps> = memo(({
    isPreSelectedGeo, isCheckedGeo, depotCount,
    depotName, isChecked, depotKey,
    depoCheckHandler
})=>{
    if(!depotCount)return null;

    if(isPreSelectedGeo){
        return (
            <button 
                className={clsx(
                    "text-[11px] font-mono px-1.5 py-0.5 rounded border transition-all",
                    (isChecked) && "bg-white text-muted-foreground border-border hover:border-red-300 hover:bg-red-50",
                    (!isChecked) && "bg-red-100 text-red-600 border-red-300 line-through hover:bg-red-200"
                )}
                onClick={()=>depoCheckHandler(!isChecked, depotKey)}
            >{depotName}</button>
        )
    }
    if(!isPreSelectedGeo && isCheckedGeo){
        return (
            <label 
                className={clsx(
                    "flex items-center gap-1.5 py-0.5 px-1.5 rounded cursor-pointer",
                    isChecked ? "transition-colors bg-emerald-50" : "transition-colors hover:bg-muted/50"
                )}
            >
                <Checkbox 
                    className="peer h-3 w-3 shrink-0 rounded-sm border border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 data-[state=checked]:text-primary-foreground"
                    checked={isChecked}
                    onCheckedChange={(checked: boolean)=>depoCheckHandler(checked, depotKey)}
                />
                <span className="text-xs font-mono">{depotName}</span>
            </label>
        )
    }
    if(!isPreSelectedGeo && !isCheckedGeo){
        return (
            <span key={depotName} className="text-[11px] font-mono text-muted-foreground">
                {depotName}
            </span>
        )
    }
})



const GeoExtensionRow: FC<IGeoExtensionRowProps> = memo(({
    className, status, isCurrent, isAdded, isPartial,
    geoName, isAllDepotChecked, isChecked, isPreSelected, 
    geoKey, depotCount, depots,
    geoCheckHandler, depoCheckHandler, allDepotCheckHandler
}) => {
    return(
        <tr className={className ?? ""}>
            <td className={clsx(
                "py-2 px-3 border-r align-middle whitespace-nowrap",
            )}>
                <label
                    data-state={isChecked ? "checked" : "unchecked"}
                    className={clsx(
                        "flex items-center gap-2 text-xs font-medium rounded px-1 py-0.5 cursor-pointer",
                        !isPreSelected && isChecked && "data-[state=checked]:bg-emerald-50 data-[state=checked]:text-emerald-800",
                        isPreSelected && !isChecked && "text-red-500",
                    )}
                >
                    <Checkbox 
                        className={clsx(
                            "h-4 w-4 rounded-sm border border-primary focus-visible:ring-2",
                            !isPreSelected && isChecked && "data-[state=checked]:bg-emerald-50 data-[state=checked]:text-emerald-800",
                            isPreSelected && !isChecked && "opacity-50 border-red-400"
                        )}
                        onCheckedChange={(checked: boolean)=>geoCheckHandler(checked, geoKey ?? "")}
                        checked={isChecked}
                    />
                    <span 
                        className={clsx(
                            isPreSelected && !isChecked && "line-through",
                            isPartial && "text-red-500"
                        )}
                    >{geoName ?? null}</span>
                    {isPreSelected && (
                        <span className={clsx(
                            "ml-auto text-[10px] font-semibold",
                            isCurrent && "text-primary",
                            isAdded && "text-emerald-500",
                            isPartial && "text-red-500"
                        )}>{status}</span>
                    )}
                </label>
            </td>
            <td 
                className={clsx(
                    "py-2 px-3",
                )}
            >
                <div
                    className={clsx(
                        "flex flex-wrap gap-x-2 gap-y-1",
                        !isPreSelected || !isChecked && "items-center",
                        !isPreSelected && !isChecked && "opacity-40"
                    )}
                >
                    {(!isPreSelected && isChecked && depotCount > 1) && (
                        <label className={clsx(
                            "flex items-center gap-1.5 py-0.5 px-2 rounded border cursor-pointer transition-colors text-[11px] font-medium",
                            isAllDepotChecked ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-muted/50 border-muted text-muted-foreground hover:bg-muted"
                        )}>
                            <Checkbox 
                                className="peer h-3 w-3 shrink-0 rounded-sm border border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 data-[state=checked]:text-primary-foreground"
                                checked={isAllDepotChecked}
                                onCheckedChange={(checked: boolean)=>allDepotCheckHandler(checked, geoKey ?? "")}
                            />
                            <span className="text-xs font-mono">All</span>
                        </label>
                    )}
                    {(depots ?? [])?.map((depot)=>(
                        <GeoExtensionDepotRow 
                            key={depot.depotId}
                            isPreSelectedGeo={isPreSelected}
                            isCheckedGeo={isChecked}
                            depotCount={depotCount}
                            {...depot}
                            depoCheckHandler={(checked: boolean, depot: string)=>depoCheckHandler(checked, depot)}
                        />
                    ))}
                </div>
                
            </td>
        </tr>
    )
})



const GeoExtensionEdit: FC<IGeoExtensionProps> = ({
    initialGeoCount, initialDepotCount,
    addedGeoCount, addedDepotCount,
    removedGeoCount, removedDepotCount,
    clusterDom,
    geoCheckHandler, depoCheckHandler, allDepotCheckHandler
}) => {
    return (
        <div className="max-h-[52vh] overflow-y-auto pr-1 -mr-1">
            <div className="space-y-3">

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground py-2 border-b">
                    {(GEO_EXTENSION_INDICATOR ?? []).map((item)=>(
                        <span className="flex items-center gap-1.5" key={item.label}>
                            <span className={`w-3 h-3 rounded-full ${item.bgColor} inline-block shrink-0`} />
                            {item.label}
                        </span>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-primary/80 inline-block"/>
                        <span className="font-medium text-foreground">{`${initialGeoCount}/${initialDepotCount}`} geo</span>
                        <span className="text-muted-foreground">(current)</span>
                    </span>
                    {(addedGeoCount > 0 || addedDepotCount > 0) && (
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"/> 
                            <span className="font-medium text-emerald-700">
                                {`+ ${addedGeoCount} geo . + ${addedDepotCount} depots`}
                            </span>
                            <span className="text-muted-foreground">(added)</span>
                        </span>
                    )}
                    {(removedGeoCount > 0 || removedDepotCount > 0) && (
                        <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block"/>
                            <span className="font-medium text-red-600">
                                {removedGeoCount > 0 && `- ${removedGeoCount} geo . `}
                                {`- ${removedDepotCount} depots`}
                            </span>
                            <span className="text-muted-foreground">(removing)</span>
                        </span>
                    )}
                </div>
                <div className="border rounded-lg overflow-hidden">
                    <div className="max-h-[340px] overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-muted border-b">
                                    <th className="text-left py-2 px-3 font-medium text-xs w-[200px]">Geography</th>
                                    <th className="text-left py-2 px-3 font-medium text-xs">Depots</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(clusterDom ?? []).map((dom: IGeoAmemdClusterDom, index: number)=>(
                                    <GeoExtensionRow 
                                        key={dom.id}
                                        className={clsx(index%2===0? "bg-background" : "bg-muted/20")}
                                        {...dom}
                                        geoCheckHandler={(checked: boolean, geo: string)=>geoCheckHandler(checked, geo)}
                                        depoCheckHandler={(checked: boolean, depot: string)=>depoCheckHandler(checked, depot)}
                                        allDepotCheckHandler={(checked: boolean, geo: string)=>allDepotCheckHandler(checked, geo)}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default GeoExtensionEdit;