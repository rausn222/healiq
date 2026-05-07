import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Building2, Boxes, Lock } from "lucide-react";
import { Card, CardContent, CardHeader } from "./card";
import { useReferenceData } from "@/controllers/useReferenceData";

interface SourcingMatrixProps {
    sourcingMode: any;
    selectedGeo: string[];
    centralizedGeo: any;
    selectedDepots: string[];
    centralizedDepots: any;
    handleSourcingModeChange: any;
    toggleCentralizedDepot: any;
    toggleAllDepotsInGeo: any;
    toggleCentralizedGeo: any;
    isReadOnly?: boolean;
    clusters?: any[];
}

export default function SourcingMatrix({
    sourcingMode,
    selectedGeo,
    centralizedGeo,
    selectedDepots,
    centralizedDepots,
    handleSourcingModeChange,
    toggleCentralizedDepot,
    toggleAllDepotsInGeo,
    toggleCentralizedGeo,
    isReadOnly = false,
    clusters: propClusters
}: Readonly<SourcingMatrixProps>) {

    const isDecentralized = sourcingMode === "decentralized";
    const activeSourcingGeo = isDecentralized ? selectedGeo : centralizedGeo;
    const activeSourcingDepots = isDecentralized ? selectedDepots : centralizedDepots;
    const selectedGeoCount = isDecentralized ? selectedGeo.length : centralizedGeo.length;
    const selectedDepotCount = isDecentralized ? selectedDepots.length : centralizedDepots.length;
    const { clusters: refClusters } = useReferenceData();
    const clusters = propClusters || refClusters;

    return (
        <div className="space-y-4" data-testid="sourcing-matrix" data-mode={sourcingMode}>
            {/* Mode toggle */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex items-center bg-muted rounded-full p-1 gap-1">
                        <button
                            type="button"
                            data-testid="toggle-decentralized"
                            onClick={() => handleSourcingModeChange("decentralized")}
                            disabled={isReadOnly}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${isDecentralized ? "bg-white dark:bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"} ${isReadOnly ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                            Decentralized
                        </button>
                        <button
                            type="button"
                            data-testid="toggle-centralized"
                            onClick={() => handleSourcingModeChange("centralized")}
                            disabled={isReadOnly}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${isDecentralized ? "text-muted-foreground hover:text-foreground" : "bg-white dark:bg-background shadow text-foreground"} ${isReadOnly ? "opacity-50 cursor-not-allowed" : ""}`}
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
                                        const DEPOT_KEY_SEPARATOR = "::";
                                        const createDepotKey = (geo: string, depotCode: string) => `${geo}${DEPOT_KEY_SEPARATOR}${depotCode}`;
                                        const geoDepotsMaster = clusters.find((d: any) => d.cluster_name === geoName);
                                        const geoDepots = geoDepotsMaster?.depots.map((depot: any) => depot.depot_code);
                                        // Always show only depots from the Distribution tab (selectedDepots)
                                        // In decentralized: all checked and read-only
                                        // In centralized: can be checked/unchecked to control centralizedDepots
                                        const depotsToDisplay = geoDepots?.filter((depot: any) => {
                                            const depotKey = createDepotKey(geoName, depot);
                                            // Support both prefixed keys and non-prefixed depot codes
                                            return selectedDepots.includes(depotKey) || selectedDepots.includes(depot);
                                        }) || [];
                                        const isGeoActive = activeSourcingGeo.includes(geoName);
                                        const allGeoDepotsActive = depotsToDisplay.length > 0 && depotsToDisplay.every((d: any) => activeSourcingDepots.includes(createDepotKey(geoName, d)));
                                        let allCursorClass: string;
                                        if (isDecentralized) {
                                            allCursorClass = "cursor-default opacity-80";
                                        } else if (isGeoActive) {
                                            allCursorClass = "cursor-pointer";
                                        } else {
                                            allCursorClass = "opacity-50 cursor-not-allowed";
                                        }
                                        const allBgClass = allGeoDepotsActive ? "bg-primary/10 border-primary/30" : "border-transparent hover:bg-muted/50";
                                        const geoCursorClass = isDecentralized ? "cursor-default" : "cursor-pointer";
                                        let geoBgClass: string;
                                        if (isGeoActive) {
                                            geoBgClass = "bg-primary/10";
                                        } else if (isDecentralized) {
                                            geoBgClass = "";
                                        } else {
                                            geoBgClass = "hover:bg-muted/50";
                                        }
                                        return (
                                            <tr key={geoName} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                                                <td className="py-2 px-3 border-r font-medium text-xs whitespace-nowrap align-middle">
                                                    <label className={`flex items-center gap-2 rounded px-1 py-0.5 ${geoCursorClass} ${geoBgClass}`}>
                                                        <Checkbox
                                                            checked={isGeoActive}
                                                            disabled={isReadOnly || isDecentralized}
                                                            onCheckedChange={isReadOnly || isDecentralized ? undefined : () => toggleCentralizedGeo(geoName)}
                                                            data-testid={`sourcing-geo-${geoName.toLowerCase().replaceAll(/[\s-]+/g, "-")}`}
                                                        />
                                                        <span>{geoName}</span>
                                                    </label>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                        {depotsToDisplay.length > 1 && (
                                                            <label className={`flex items-center gap-1.5 py-1 px-2 rounded border transition-colors
                                              ${allCursorClass}
                                              ${allBgClass}`}>
                                                                <Checkbox
                                                                    checked={allGeoDepotsActive}
                                                                    disabled={isReadOnly || isDecentralized || !isGeoActive}
                                                                    onCheckedChange={isReadOnly || isDecentralized ? undefined : () => toggleAllDepotsInGeo(depotsToDisplay.map(d => createDepotKey(geoName, d)))}
                                                                    data-testid={`sourcing-all-depots-${geoName.toLowerCase().replaceAll(/[\s-]+/g, "-")}`}
                                                                />
                                                                <span className="text-[10px] font-medium text-muted-foreground">All</span>
                                                            </label>
                                                        )}
                                                        {depotsToDisplay.map((depot: any) => {
                                                            const depotKey = createDepotKey(geoName, depot);
                                                            const isActive = activeSourcingDepots.includes(depotKey);
                                                            let cursorClass: string;
                                                            if (isDecentralized) {
                                                                cursorClass = "cursor-default opacity-80";
                                                            } else if (isGeoActive) {
                                                                cursorClass = "cursor-pointer";
                                                            } else {
                                                                cursorClass = "opacity-50 cursor-not-allowed";
                                                            }
                                                            let bgClass: string;
                                                            if (isActive) {
                                                                bgClass = "bg-primary/10";
                                                            } else if (isDecentralized) {
                                                                bgClass = "";
                                                            } else {
                                                                bgClass = "hover:bg-muted/50";
                                                            }
                                                            return (
                                                                <label key={depot}
                                                                    className={`flex items-center gap-1.5 py-1 px-2 rounded transition-colors
                                                  ${cursorClass}
                                                  ${bgClass}`}>
                                                                    <Checkbox
                                                                        checked={isActive}
                                                                        disabled={isReadOnly || isDecentralized || !isGeoActive}
                                                                        onCheckedChange={isReadOnly || isDecentralized ? undefined : () => toggleCentralizedDepot(depotKey)}
                                                                        data-testid={`sourcing-depot-${depot.toLowerCase().replaceAll(/[\s-]+/g, "-")}`}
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