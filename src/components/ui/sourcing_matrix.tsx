import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Building2, Boxes, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "./card";
import { useReferenceData } from "@/controllers/useReferenceData";
import { useEffect, useMemo, useState } from "react";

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
    initialDepotSourceMap?: Record<string, string>;
    onDepotSourceMapChange?: (map: Record<string, string>) => void;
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
    clusters: propClusters,
    initialDepotSourceMap,
    onDepotSourceMapChange
}: Readonly<SourcingMatrixProps>) {
    const { clusters: refClusters } = useReferenceData();
    const clusters = propClusters || refClusters;

    const selectedDepotRows = useMemo(() => {
        const DEPOT_KEY_SEPARATOR = "::";
        const createDepotKey = (geo: string, depotCode: string) => `${geo}${DEPOT_KEY_SEPARATOR}${depotCode}`;

        return selectedGeo.flatMap((geoName: any) => {
            const geoDepotsMaster = clusters.find((d: any) => d.cluster_name === geoName);
            const geoDepots = geoDepotsMaster?.depots.map((depot: any) => depot.depot_code) || [];

            return geoDepots
                .filter((depot: any) => {
                    const depotKey = createDepotKey(geoName, depot);
                    return selectedDepots.includes(depotKey) || selectedDepots.includes(depot);
                })
                .map((depot: any) => ({
                    geoName,
                    depot,
                    depotKey: createDepotKey(geoName, depot),
                }));
        });
    }, [selectedGeo, selectedDepots, clusters]);

    const sourcingOptions = useMemo(
        () => Array.from(new Set(selectedDepotRows.map(row => row.depot))).sort((a, b) => a.localeCompare(b)),
        [selectedDepotRows]
    );

    const depotRowByKey = useMemo(
        () => new Map(selectedDepotRows.map(row => [row.depotKey, row])),
        [selectedDepotRows]
    );

    const [depotSourceMap, setDepotSourceMap] = useState<Record<string, string>>(() => initialDepotSourceMap || {});
    const [selectVersionMap, setSelectVersionMap] = useState<Record<string, number>>({});

    useEffect(() => {
        if (!initialDepotSourceMap) return;
        setDepotSourceMap(prev => ({ ...prev, ...initialDepotSourceMap }));
    }, [initialDepotSourceMap]);

    useEffect(() => {
        setDepotSourceMap(prev => {
            const nextMap: Record<string, string> = {};
            Object.entries(prev).forEach(([depotKey, sourceDepot]) => {
                if (depotRowByKey.has(depotKey)) {
                    nextMap[depotKey] = sourceDepot;
                }
            });
            return nextMap;
        });
    }, [depotRowByKey]);

    useEffect(() => {
        onDepotSourceMapChange?.(depotSourceMap);
    }, [depotSourceMap, onDepotSourceMapChange]);

    const sourcedDepots = useMemo(
        () =>
            new Set(
                Object.entries(depotSourceMap)
                    .filter(([depotKey, sourceDepot]) => {
                        const row = depotRowByKey.get(depotKey);
                        return row ? row.depot !== sourceDepot : false;
                    })
                    .map(([, sourceDepot]) => sourceDepot)
            ),
        [depotRowByKey, depotSourceMap]
    );

    const unavailableSourceDepots = useMemo(
        () =>
            new Set(
                selectedDepotRows
                    .filter(row => depotSourceMap[row.depotKey] && depotSourceMap[row.depotKey] !== row.depot)
                    .map(row => row.depot)
            ),
        [depotSourceMap, selectedDepotRows]
    );

    const hasCentralizedSelection = useMemo(
        () => sourcedDepots.size > 0,
        [sourcedDepots]
    );

    const modeLabel = hasCentralizedSelection ? "Centralized" : "Decentralized";
    const selectedGeoCount = selectedGeo.length;
    const selectedDepotCount = selectedDepotRows.length;

    const handleSourceChange = (depotKey: string, newSource: string) => {
        const originalDepot = depotRowByKey.get(depotKey)?.depot;

        setDepotSourceMap(prev => {
            const nextMap = { ...prev };
            if (originalDepot) {
                selectedDepotRows
                    .filter(row => row.depot === originalDepot)
                    .forEach(row => {
                        nextMap[row.depotKey] = newSource;
                    });
            } else {
                nextMap[depotKey] = newSource;
            }

            const anyDifferent = Object.entries(nextMap).some(([key, source]) => {
                const row = depotRowByKey.get(key);
                return row ? row.depot !== source : false;
            });
            handleSourcingModeChange(anyDifferent ? "centralized" : "decentralized");
            return nextMap;
        });

        if (originalDepot) {
            setSelectVersionMap(prev => {
                const nextMap = { ...prev };
                selectedDepotRows
                    .filter(row => row.depot === originalDepot)
                    .forEach(row => {
                        nextMap[row.depotKey] = (prev[row.depotKey] ?? 0) + 1;
                    });
                return nextMap;
            });
        }
    };

    const handleResetSource = (depotKey: string) => {
        const originalDepot = depotRowByKey.get(depotKey)?.depot;

        setDepotSourceMap(prev => {
            const nextMap = { ...prev };
            if (originalDepot) {
                selectedDepotRows
                    .filter(row => row.depot === originalDepot)
                    .forEach(row => {
                        delete nextMap[row.depotKey];
                    });
            } else {
                delete nextMap[depotKey];
            }
            const anyDifferent = Object.entries(nextMap).some(([key, source]) => {
                const currentRow = depotRowByKey.get(key);
                return currentRow ? currentRow.depot !== source : false;
            });
            handleSourcingModeChange(anyDifferent ? "centralized" : "decentralized");
            return nextMap;
        });

        if (originalDepot) {
            setSelectVersionMap(prev => {
                const nextMap = { ...prev };
                selectedDepotRows
                    .filter(row => row.depot === originalDepot)
                    .forEach(row => {
                        nextMap[row.depotKey] = (prev[row.depotKey] ?? 0) + 1;
                    });
                return nextMap;
            });
        } else {
            setSelectVersionMap(prev => ({ ...prev, [depotKey]: (prev[depotKey] ?? 0) + 1 }));
        }
    };

    return (
        <div className="space-y-4" data-testid="sourcing-matrix" data-mode={sourcingMode}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Boxes className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold">{modeLabel}</h3>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">{selectedGeoCount} geo selected</Badge>
                    <Badge variant="outline" className="text-[10px]">{selectedDepotCount} depots selected</Badge>
                </div>
            </div>

            {selectedDepotRows.length === 0 ? (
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
                            <h3 className="text-sm font-semibold">Sourcing by Depot</h3>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Choose a sourcing depot for each selected depot. Changing any row switches to Centralized.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-muted/50 border-b">
                                        <th className="text-left py-2 px-3 font-medium text-xs w-[25%]">Geography</th>
                                        <th className="text-left py-2 px-3 font-medium text-xs w-[25%]">Distribution Depot</th>
                                        <th className="text-left py-2 px-3 font-medium text-xs w-[50%]">Sourcing Depot</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedDepotRows.map((row, idx) => {
                                        const isDisabledSourceDepot = sourcedDepots.has(row.depot);

                                        return (
                                            <tr key={row.depotKey} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                                                <td className="py-2 px-3 text-xs font-medium whitespace-nowrap align-middle">
                                                    {row.geoName}
                                                </td>
                                                <td className="py-2 px-3 text-xs font-mono whitespace-nowrap align-middle">
                                                    {row.depot}
                                                </td>
                                                <td className="py-2 px-3 align-middle">
                                                    <div className="flex items-center gap-2 max-w-xs">
                                                        {isDisabledSourceDepot ? (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <span className="w-full">
                                                                            <Select
                                                                                key={`${row.depotKey}-${selectVersionMap[row.depotKey] ?? 0}`}
                                                                                value={depotSourceMap[row.depotKey] ?? row.depot}
                                                                                onValueChange={(value) => handleSourceChange(row.depotKey, value)}
                                                                                disabled={isReadOnly || isDisabledSourceDepot}
                                                                            >
                                                                                <SelectTrigger className="w-full h-9 text-sm">
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent>
                                                                                    {sourcingOptions
                                                                                        .filter(option =>
                                                                                            option === (depotSourceMap[row.depotKey] ?? row.depot) || !unavailableSourceDepots.has(option)
                                                                                        )
                                                                                        .map(option => (
                                                                                            <SelectItem key={option} value={option}>
                                                                                                {option}
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </span>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>This is a Sourcing Depot</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        ) : (
                                                            <Select
                                                                key={`${row.depotKey}-${selectVersionMap[row.depotKey] ?? 0}`}
                                                                value={depotSourceMap[row.depotKey] ?? row.depot}
                                                                onValueChange={(value) => handleSourceChange(row.depotKey, value)}
                                                                disabled={isReadOnly || isDisabledSourceDepot}
                                                            >
                                                                <SelectTrigger className="w-full h-9 text-sm">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {sourcingOptions
                                                                        .filter(option =>
                                                                            option === (depotSourceMap[row.depotKey] ?? row.depot) || !unavailableSourceDepots.has(option)
                                                                        )
                                                                        .map(option => (
                                                                            <SelectItem key={option} value={option}>
                                                                                {option}
                                                                            </SelectItem>
                                                                        ))}
                                                                </SelectContent>
                                                            </Select>
                                                        )}
                                                        {Object.hasOwn(depotSourceMap, row.depotKey) && depotSourceMap[row.depotKey] !== row.depot && !isReadOnly && !isDisabledSourceDepot && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 shrink-0"
                                                                onClick={() => handleResetSource(row.depotKey)}
                                                                aria-label={`Reset sourcing depot for ${row.depot}`}
                                                                title={`Reset sourcing depot for ${row.depot}`}
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </Button>
                                                        )}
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
