import { Checkbox } from "@/components/ui/checkbox";
import { CardContent } from "@/components/ui/card";
import { Available_Depots, GEOGRAPHY, NO_GEOGRAPHY_DATA_AVAILABLE } from "@/lib/constants";

export interface GeographyDepotProps {
    selectedGeo: string[];
    selectedDepotKeys: string[];
    toggleArrayItem: (type: "geography" | "depot", value: string) => void;
    disabled?: boolean;
    clusters: any[];
    depotCodesForGreenHighlight?: string[];
}

export const GeographyDepot = (props: GeographyDepotProps) => {
    const { clusters = [], depotCodesForGreenHighlight = [] } = props;

    if (!clusters?.length) {
        return (
            <CardContent>
                <div className="text-sm text-muted-foreground">
                    {NO_GEOGRAPHY_DATA_AVAILABLE}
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
                                {GEOGRAPHY}
                            </th>
                            <th className="py-2 px-3 text-xs">
                                {Available_Depots}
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
                            const isGeoSelected =
                                props.selectedGeo.includes(geoName);

                            const allSelected =
                                isGeoSelected &&
                                depotCodes.length > 0 &&
                                depotCodes.every((code: string) =>
                                    props.selectedDepotKeys.includes(depotKeyFor(code))
                                );

                            const someSelected =
                                isGeoSelected && depotCodes.some((code: string) =>
                                    props.selectedDepotKeys.includes(depotKeyFor(code))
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
                                                className={someSelected && depotCodes.some((code: string) =>
                                                    depotCodesForGreenHighlight.includes(code)
                                                ) ? "border-green-800 bg-white text-green-800" : ""}
                                                onCheckedChange={props.disabled ? undefined : () => {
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
                                                         */
                                                        depotCodes.forEach(
                                                            (code: string) => {
                                                                const depotKey = depotKeyFor(code);
                                                                if (
                                                                    props.selectedDepotKeys.includes(
                                                                        depotKey
                                                                    )
                                                                ) {
                                                                    props.toggleArrayItem(
                                                                        "depot",
                                                                        depotKey
                                                                    );
                                                                }
                                                            }
                                                        );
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
                                                        ${(() => {
                                                            const hasHighlightedDepots = depotCodes.every((code: string) =>
                                                                depotCodesForGreenHighlight.includes(code)
                                                            );
                                                            if (allSelected && hasHighlightedDepots) {
                                                                return "bg-green-200 border-green-600 text-green-900";
                                                            }
                                                            if (allSelected) {
                                                                return "bg-primary/10 border-primary/30";
                                                            }
                                                            if (someSelected) {
                                                                return "bg-muted/50";
                                                            }
                                                            return "";
                                                        })()}`}
                                                >
                                                    <Checkbox
                                                        checked={allSelected}
                                                        disabled={
                                                            !isGeoSelected ||
                                                            props.disabled
                                                        }
                                                        className={allSelected && depotCodes.some((code: string) =>
                                                            depotCodesForGreenHighlight.includes(code)
                                                        ) ? "border-green-800 bg-white text-green-800" : ""}
                                                        onCheckedChange={!isGeoSelected || props.disabled ? undefined : () => {
                                                            depotCodes.forEach(
                                                                (code: string) => {
                                                                    const depotKey = depotKeyFor(code);
                                                                    const isSelected =
                                                                        props.selectedDepotKeys.includes(
                                                                            depotKey
                                                                        );

                                                                    if (
                                                                        (allSelected &&
                                                                            isSelected) ||
                                                                        (!allSelected &&
                                                                            !isSelected)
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
                                                    props.selectedDepotKeys.includes(
                                                        depotKey
                                                    );

                                                const hoverCondition = isChecked ? "bg-primary/10 border-primary/20" : "border-transparent hover:bg-muted/50";

                                                return (
                                                    <label
                                                        key={depot.depot_id}
                                                        className={`flex items-center gap-1 px-2 py-1 rounded cursor-pointer border
                                                            ${isChecked && depotCodesForGreenHighlight.includes(depot.depot_code)
                                                                ? "bg-green-200 border-green-700 text-green-900"
                                                                : hoverCondition
                                                            }`}
                                                    >
                                                        <Checkbox
                                                            checked={isChecked}
                                                            disabled={
                                                                !isGeoSelected ||
                                                                props.disabled
                                                            }
                                                            className={depotCodesForGreenHighlight.includes(depot.depot_code) && isChecked ? "border-green-800 bg-white text-green-800" : ""}
                                                            onCheckedChange={!isGeoSelected || props.disabled ? undefined : () => {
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
