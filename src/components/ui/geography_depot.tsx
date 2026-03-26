import { CLUSTERS, GEOGRAPHY_DEPOT_MAP } from "@/lib/distribution-data";
import { Checkbox } from "@/components/ui/checkbox";
import { CardContent } from "./card";

export interface GeographyDepotParams {
    selectedGeo: any;
    selectedDepots: any;
    toggleArrayItem: any;
};


const GeographyDepot = (props: GeographyDepotParams) => {
    return (
        <CardContent>
            <div className="border rounded-lg overflow-hidden" data-testid="checkboxes-geography-depot">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted/50 border-b">
                            <th className="text-left py-2 px-3 font-medium text-xs w-[200px]">Geography</th>
                            <th className="text-left py-2 px-3 font-medium text-xs">Available Depots</th>
                        </tr>
                    </thead>
                    <tbody>
                        {CLUSTERS.map((cluster: any, idx: any) => {
                            const isGeoSelected = props.selectedGeo.includes(cluster.name);
                            const geoDepots = GEOGRAPHY_DEPOT_MAP[cluster.name] || [];
                            const allGeoDepotsSelected = geoDepots.length > 0 && geoDepots.every(d => props.selectedDepots.includes(d));
                            const someGeoDepotsSelected = geoDepots.some(d => props.selectedDepots.includes(d));
                            return (
                                <tr key={cluster.name} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                                    <td className="py-2 px-3 border-r font-medium text-xs whitespace-nowrap align-middle">
                                        <label className={`flex items-center gap-2 cursor-pointer rounded px-1 py-0.5 ${isGeoSelected ? "bg-primary/10" : "hover:bg-muted/50"}`}>
                                            <Checkbox
                                                checked={isGeoSelected}
                                                onCheckedChange={() => props.toggleArrayItem("geography", cluster.name)}
                                                data-testid={`checkbox-geo-${cluster?.name?.toLowerCase().replace(/[\s-]+/g, "-")}`}
                                            />
                                            <span>{cluster.name}</span>
                                        </label>
                                    </td>
                                    <td className="py-2 px-3">
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                            {geoDepots.length > 1 && (
                                                <label className={`flex items-center gap-1.5 py-1 px-2 rounded transition-colors border ${!isGeoSelected ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${allGeoDepotsSelected ? "bg-primary/10 border-primary/30" : someGeoDepotsSelected ? "bg-muted/50 border-muted" : "hover:bg-muted/50 border-transparent"}`}>
                                                    <Checkbox
                                                        checked={allGeoDepotsSelected}
                                                        disabled={!isGeoSelected}
                                                        onCheckedChange={() => {
                                                            geoDepots.forEach(depot => {
                                                                const isCurrentlySelected = props.selectedDepots.includes(depot);
                                                                if (allGeoDepotsSelected && isCurrentlySelected) {
                                                                    props.toggleArrayItem("depot", depot);
                                                                } else if (!allGeoDepotsSelected && !isCurrentlySelected) {
                                                                    props.toggleArrayItem("depot", depot);
                                                                }
                                                            });
                                                        }}
                                                        data-testid={`checkbox-geo-depots-${cluster.name.toLowerCase().replace(/[\s-]+/g, "-")}`}
                                                    />
                                                    <span className="text-[10px] font-medium text-muted-foreground">All</span>
                                                </label>
                                            )}
                                            {geoDepots.map(depot => {
                                                const isChecked = props.selectedDepots.includes(depot);
                                                return (
                                                    <label key={depot} className={`flex items-center gap-1.5 py-1 px-2 rounded transition-colors ${!isGeoSelected ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${isChecked ? "bg-primary/10" : "hover:bg-muted/50"}`}>
                                                        <Checkbox
                                                            checked={isChecked}
                                                            disabled={!isGeoSelected}
                                                            onCheckedChange={() => props.toggleArrayItem("depot", depot)}
                                                            data-testid={`checkbox-depot-${depot.toLowerCase()}`}
                                                        />
                                                        <span className="text-xs font-mono">{depot}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </CardContent>
    );
}

export default GeographyDepot;