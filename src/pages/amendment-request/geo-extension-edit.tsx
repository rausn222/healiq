import { FC, useMemo } from "react";
import {GEO_EXTENSION_INDICATOR} from "@/constants/amendment-request";
import {IGeoExtensionEditProps} from "@/../shared/types/amendment-request";
import { Checkbox } from "@/components/ui/checkbox";
import clsx from "clsx";

const GeoExtensionEdit: FC<IGeoExtensionEditProps> = ({clusters, selectedGeo, selectedDepotKeys}) => {
    console.log({clusters, selectedGeo, selectedDepotKeys});

    const currentCount = useMemo(()=>{
        const geoCount = selectedGeo?.length;
        const depotCount = selectedDepotKeys?.length;
        return `${geoCount}/${depotCount}`;
    },[selectedGeo, selectedDepotKeys]);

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
                        <span className="font-medium text-foreground">{currentCount} geo</span>
                        <span className="text-muted-foreground">(current)</span>
                    </span>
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
                                {(clusters ?? []).map((cluster, index)=>{
                                    const geoId = cluster?.cluster_id ?? null;
                                    const geoName = cluster.cluster_name ?? null;
                                    const geoDepots = cluster.depots || [];
                                    const depotCodes = geoDepots.map((d: any) => d.depot_code);

                                    const isGeoSelected = selectedGeo.includes(geoName);

                                    return (
                                        <tr 
                                            key={geoId ?? index}
                                            className={clsx(index%2===0? "bg-background" : "bg-muted/20")}
                                        >
                                            <td className="py-2 px-3 border-r align-middle whitespace-nowrap">
                                                <label className="flex items-center gap-2 text-xs font-medium rounded px-1 py-0.5 cursor-pointer">
                                                    <Checkbox 
                                                        className="h-4 w-4 rounded-sm border border-primary focus-visible:ring-2 disabled:opacity-50 data-[state=checked]:bg-primary"
                                                        checked={isGeoSelected}
                                                    />
                                                    <span>{geoName}</span>
                                                    {isGeoSelected && <span className="ml-auto text-[10px] text-primary font-semibold">current</span>}
                                                </label>
                                                
                                            </td>
                                            <td className="py-2 px-3">
                                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                    
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground text-center py-1">
                    Check a geography to add it; uncheck a current geography or click its depot chips to request removal.
                </p>

            </div>
        </div>
    )
}

export default GeoExtensionEdit;