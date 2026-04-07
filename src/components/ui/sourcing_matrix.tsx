import { GEOGRAPHY_DEPOT_MAP } from "@/lib/distribution-data";
import { Checkbox } from "@/components/ui/checkbox";
import { TabsContent } from "@radix-ui/react-tabs";
import { Badge } from "@/components/ui/badge";
import { Building2, Boxes } from "lucide-react";
import { Card, CardContent, CardHeader } from "./card";
import { Lock } from "lucide-react";
import { useReferenceData } from "@/controllers/useReferenceData";

interface SourcingMatrixProps {
    sourcingMode: any;
    selectedGeo: string[];
    centralizedGeo: any;
    selectedDepots: string[];
    centralizedDepots: any;
    handleSourcingModeChange: any;
    toggleCentralizedDepot: any;
    toggleCentralizedGeo: any;
}

export default function SourcingMatrix({
    sourcingMode,
    selectedGeo,
    centralizedGeo,
    selectedDepots,
    centralizedDepots,
    handleSourcingModeChange,
    toggleCentralizedDepot,
    toggleCentralizedGeo
}: SourcingMatrixProps) {

    const isDecentralized = sourcingMode === "decentralized";
    const activeSourcingGeo = isDecentralized ? selectedGeo : centralizedGeo;
    const activeSourcingDepots = isDecentralized ? selectedDepots : centralizedDepots;
    const selectedGeoCount = isDecentralized ? selectedGeo.length : centralizedGeo.length;
    const selectedDepotCount = isDecentralized ? selectedDepots.length : centralizedDepots.length;
    const { clusters } = useReferenceData();

    return (
        <div className="space-y-4">
            {/* Mode toggle */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-muted rounded-full p-1 gap-1">
                        <button
                            type="button"
                            data-testid="toggle-decentralized"
                            onClick={() => handleSourcingModeChange("decentralized")}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${isDecentralized ? "bg-white dark:bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                        >
                            Decentralized
                        </button>
                        <button
                            type="button"
                            data-testid="toggle-centralized"
                            onClick={() => handleSourcingModeChange("centralized")}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${!isDecentralized ? "bg-white dark:bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                        >
                            Centralized
                        </button>
                    </div>
                    {isDecentralized && (
                        <Badge variant="secondary" className="text-[10px] gap-1">
                            <Lock className="h-2.5 w-2.5" /> Read-only · from Distribution
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">{selectedGeoCount} geo selected</Badge>
                    <Badge variant="outline" className="text-[10px]">{selectedDepotCount} depots selected</Badge>
                </div>
            </div>

            {selectedGeo.length === 0 ? (
                <Card>
                    <CardContent className="py-10 text-center">
                        <Building2 className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No geography selected in Distribution tab.</p>
                        <p className="text-xs text-muted-foreground/60 mt-1">Select clusters in the Distribution tab first.</p>
                    </CardContent>
                </Card>
            ) : (
                <Card data-testid="sourcing-matrix-table">
                    <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                            <Boxes className="h-4 w-4 text-primary" />
                            <h3 className="text-sm font-semibold">Sourcing by Geography & Depot</h3>
                        </div>
                        {!isDecentralized && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Select the geographies and depots for centralized sourcing.
                            </p>
                        )}
                    </CardHeader>
                    <CardContent>
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-muted/50 border-b">
                                        <th className="text-left py-2 px-3 font-medium text-xs w-[200px]">Geography</th>
                                        <th className="text-left py-2 px-3 font-medium text-xs">Depots</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedGeo.map((geoName: any, idx: any) => {
                                        const geoDepotsMaster = clusters.filter((d: any) => d.cluster_name === geoName);
                                        const geoDepots = geoDepotsMaster[0].depots.map((depot: any) => depot.depot_code);
                                        const depotsToDisplay = geoDepots.filter((depot: any) => selectedDepots.includes(depot));
                                        const isGeoActive = activeSourcingGeo.includes(geoName);
                                        const allGeoDepotsActive = depotsToDisplay.length > 0 && depotsToDisplay.every((d: any) => activeSourcingDepots.includes(d));
                                        return (
                                            <tr key={geoName} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                                                <td className="py-2 px-3 border-r font-medium text-xs whitespace-nowrap align-middle">
                                                    <label className={`flex items-center gap-2 rounded px-1 py-0.5 ${isDecentralized ? "cursor-default" : "cursor-pointer"} ${isGeoActive ? "bg-primary/10" : isDecentralized ? "" : "hover:bg-muted/50"}`}>
                                                        <Checkbox
                                                            checked={isGeoActive}
                                                            disabled={isDecentralized}
                                                            onCheckedChange={isDecentralized ? undefined : () => toggleCentralizedGeo(geoName)}
                                                            data-testid={`sourcing-geo-${geoName.toLowerCase().replace(/[\s-]+/g, "-")}`}
                                                        />
                                                        <span>{geoName}</span>
                                                    </label>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                        {depotsToDisplay.length > 1 && (
                                                            <label className={`flex items-center gap-1.5 py-1 px-2 rounded border transition-colors
                                              ${isDecentralized ? "cursor-default opacity-80" : !isGeoActive ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                              ${allGeoDepotsActive ? "bg-primary/10 border-primary/30" : "border-transparent hover:bg-muted/50"}`}>
                                                                <Checkbox
                                                                    checked={allGeoDepotsActive}
                                                                    disabled={isDecentralized || !isGeoActive}
                                                                    onCheckedChange={isDecentralized ? undefined : () => {
                                                                        depotsToDisplay.forEach((depot: any) => {
                                                                            const isActive = centralizedDepots.includes(depot);
                                                                            if (allGeoDepotsActive && isActive) toggleCentralizedDepot(depot);
                                                                            else if (!allGeoDepotsActive && !isActive) toggleCentralizedDepot(depot);
                                                                        });
                                                                    }}
                                                                    data-testid={`sourcing-all-depots-${geoName.toLowerCase().replace(/[\s-]+/g, "-")}`}
                                                                />
                                                                <span className="text-[10px] font-medium text-muted-foreground">All</span>
                                                            </label>
                                                        )}
                                                        {depotsToDisplay.map((depot: any) => {
                                                            const isActive = activeSourcingDepots.includes(depot);
                                                            return (
                                                                <label key={depot}
                                                                    className={`flex items-center gap-1.5 py-1 px-2 rounded transition-colors
                                                  ${isDecentralized ? "cursor-default opacity-80" : !isGeoActive ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                                  ${isActive ? "bg-primary/10" : isDecentralized ? "" : "hover:bg-muted/50"}`}>
                                                                    <Checkbox
                                                                        checked={isActive}
                                                                        disabled={isDecentralized || !isGeoActive}
                                                                        onCheckedChange={isDecentralized ? undefined : () => toggleCentralizedDepot(depot)}
                                                                        data-testid={`sourcing-depot-${depot.toLowerCase()}`}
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
                </Card>
            )}
        </div>
    );
}