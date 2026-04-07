import { Checkbox } from "@/components/ui/checkbox";
import { CardContent } from "./card";
import { useReferenceData } from "@/controllers/useReferenceData";

export interface GeographyDepotParams {
    selectedGeo: string[];
    selectedDepotKeys: string[];
    toggleArrayItem: (type: "geography" | "depot", value: string) => void;
    disabled?: boolean;
}

const GeographyDepot = (props: GeographyDepotParams) => {
    const { clusters } = useReferenceData();

    if (!clusters?.length) {
        return (
            <CardContent>
                <div className="text-sm text-muted-foreground">
                    No geography data available
                </div>
            </CardContent>
        );
    }

    return (
        <CardContent>
            <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted/50 border-b">
                            <th className="py-2 px-3 text-xs w-[200px]">
                                Geography
                            </th>
                            <th className="py-2 px-3 text-xs">
                                Available Depots
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {clusters.map((cluster: any, idx: number) => {
                            const geoName = cluster.cluster_name;
                            const geoDepots = cluster.depots || [];
                            const depotCodes = geoDepots.map(
                                (d: any) => d.depot_code
                            );

                            const depotKeyFor = (code: string) => `${geoName}::${code}`;
                            const hasSingleDepot = depotCodes.length === 1;
                            const singleDepotCode = depotCodes[0];
                            const isGeoSelected =
                                props.selectedGeo.includes(geoName);

                            const allSelected =
                                isGeoSelected &&
                                depotCodes.length > 0 &&
                                depotCodes.every((code: string) =>
                                    props.selectedDepotKeys.includes(depotKeyFor(code)) ||
                                    props.selectedDepotKeys.includes(code)
                                );

                            const someSelected =
                                isGeoSelected && depotCodes.some((code: string) =>
                                    props.selectedDepotKeys.includes(depotKeyFor(code)) ||
                                    props.selectedDepotKeys.includes(code)
                                );

                            return (
                                <tr
                                    key={cluster.cluster_id}
                                    className={
                                        idx % 2 === 0
                                            ? "bg-background"
                                            : "bg-muted/20"
                                    }
                                >
                                    {/* Geography */}
                                    <td className="border-r px-3 py-2 text-xs font-medium">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <Checkbox
                                                checked={isGeoSelected}
                                                disabled={props.disabled}
                                                onCheckedChange={() => {
                                                    const wasSelected =
                                                        props.selectedGeo.includes(
                                                            geoName
                                                        );

                                                    // Toggle geography itself
                                                    props.toggleArrayItem(
                                                        "geography",
                                                        geoName
                                                    );

                                                    if (wasSelected) {
                                                        /**
                                                         * ✅ DESELECT geography
                                                         * - remove all depots
                                                         * - single depot auto‑deselects
                                                         */
                                                        depotCodes.forEach(
                                                            (code: string) => {
                                                                const depotKey = depotKeyFor(code);
                                                                if (
                                                                    props.selectedDepotKeys.includes(
                                                                        depotKey
                                                                    ) ||
                                                                    props.selectedDepotKeys.includes(
                                                                        code
                                                                    )
                                                                ) {
                                                                    props.toggleArrayItem(
                                                                        "depot",
                                                                        depotKey
                                                                    );
                                                                }
                                                            }
                                                        );
                                                    } else {
                                                        /**
                                                         * ✅ SELECT geography
                                                         * - only auto‑select if it has ONE depot
                                                         */
                                                        if (
                                                            hasSingleDepot &&
                                                            !props.selectedDepotKeys.includes(
                                                                depotKeyFor(singleDepotCode)
                                                            ) &&
                                                            !props.selectedDepotKeys.includes(
                                                                singleDepotCode
                                                            )
                                                        ) {
                                                            props.toggleArrayItem(
                                                                "depot",
                                                                depotKeyFor(singleDepotCode)
                                                            );
                                                        }
                                                    }
                                                }}
                                            />
                                            {geoName}
                                        </label>
                                    </td>

                                    {/* Depots */}
                                    <td className="px-3 py-2">
                                        <div className="flex flex-wrap gap-2">
                                            {/* ALL (only for multiple depots) */}
                                            {geoDepots.length > 1 && (
                                                <label
                                                    className={`flex items-center gap-1 px-2 py-1 border rounded cursor-pointer
                                                        ${allSelected
                                                            ? "bg-primary/10 border-primary/30"
                                                            : someSelected
                                                                ? "bg-muted/50"
                                                                : ""
                                                        }`}
                                                >
                                                    <Checkbox
                                                        checked={allSelected}
                                                        disabled={
                                                            !isGeoSelected ||
                                                            props.disabled
                                                        }
                                                        onCheckedChange={() => {
                                                            depotCodes.forEach(
                                                                (code: string) => {
                                                                    const depotKey = depotKeyFor(code);
                                                                    const isSelected =
                                                                        props.selectedDepotKeys.includes(
                                                                            depotKey
                                                                        ) ||
                                                                        props.selectedDepotKeys.includes(
                                                                            code
                                                                        );

                                                                    if (
                                                                        allSelected &&
                                                                        isSelected
                                                                    ) {
                                                                        props.toggleArrayItem(
                                                                            "depot",
                                                                            depotKey
                                                                        );
                                                                    } else if (
                                                                        !allSelected &&
                                                                        !isSelected
                                                                    ) {
                                                                        props.toggleArrayItem(
                                                                            "depot",
                                                                            depotKey
                                                                        );
                                                                    }
                                                                }
                                                            );
                                                        }}
                                                    />
                                                    <span className="text-[10px]">
                                                        All
                                                    </span>
                                                </label>
                                            )}

                                            {/* INDIVIDUAL DEPOTS */}
                                            {geoDepots.map((depot: any) => {
                                                const depotKey = depotKeyFor(depot.depot_code);
                                                const isChecked =
                                                    isGeoSelected &&
                                                    (props.selectedDepotKeys.includes(
                                                        depotKey
                                                    ) ||
                                                        props.selectedDepotKeys.includes(
                                                            depot.depot_code
                                                        ));

                                                return (
                                                    <label
                                                        key={depot.depot_id}
                                                        className={`flex items-center gap-1 px-2 py-1 rounded cursor-pointer
                                                            ${isChecked
                                                                ? "bg-primary/10"
                                                                : "hover:bg-muted/50"
                                                            }`}
                                                    >
                                                        <Checkbox
                                                            checked={isChecked}
                                                            disabled={
                                                                !isGeoSelected ||
                                                                props.disabled
                                                            }
                                                            onCheckedChange={() => {
                                                                /**
                                                                 * ✅ Selecting a depot
                                                                 * keeps geography selected
                                                                 */
                                                                if (
                                                                    !props.selectedGeo.includes(
                                                                        geoName
                                                                    )
                                                                ) {
                                                                    props.toggleArrayItem(
                                                                        "geography",
                                                                        geoName
                                                                    );
                                                                }

                                                                props.toggleArrayItem(
                                                                    "depot",
                                                                    depotKey
                                                                );
                                                            }}
                                                        />
                                                        <span className="text-xs font-mono">
                                                            {depot.depot_code}
                                                        </span>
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
};

export default GeographyDepot;