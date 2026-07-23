import { FC } from "react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { ISourcingAmendmentProps } from "@/../shared/types/amendment-request";
import { X, Boxes, Info } from "lucide-react";
import clsx from "clsx";
import {BusinessJustificationEdit} from "./business-justification";

const SourcingAmendmentEdit: FC<ISourcingAmendmentProps> = ({
    sourcingType,
    sourcingDom,
    depotSourceMap,
    sourcingDepots,
    disabledDepotSet,
    effectiveDate,
    businessJustification,
    changeDepotSourceMapHandler,
    resetDepotSourceMapHandler,
    setBusinessJustification,
    setEffectiveDate
}) => {
    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="flex items-center gap-2 mb-4 pl-2">
                <Boxes className="h-4 w-4 text-primary" />

                <h3 className="text-sm font-semibold cursor-help">
                    {sourcingType === "centralized" ? "Centralized" : "Decentralized"}
                    <Info className="h-3 w-3 text-primary ml-1 inline-block cursor-help" />
                </h3>
            </div>

            <div className="rounded-md border overflow-hidden">
                <div className="max-h-[300px] overflow-auto">
                    <table className="min-w-full text-xs border-separate border-spacing-0">
                        <thead className="sticky top-0 z-30 bg-white shadow-sm">
                            <tr className="border-b bg-muted/50">
                                <th className="text-left py-2 px-3 font-medium text-xs bg-white w-[25%]">
                                    Geography
                                </th>

                                <th className="text-left py-2 px-3 font-medium text-xs bg-white w-[25%]">
                                    Selected DC
                                </th>

                                <th className="text-left py-2 px-3 font-medium text-xs bg-white w-[50%]">
                                    Sourcing DC
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {(sourcingDom ?? []).map((item, idx) => {
                                const currentValue = depotSourceMap[item.depotKey] ?? "";
                                const isDisabled = disabledDepotSet.has(item.selectedDepot);
                                const isChanged = currentValue !== item.selectedDepot;

                                return (
                                    <tr
                                        key={item.depotKey}
                                        className={clsx(
                                            idx % 2 === 0 ? "bg-background" : "bg-muted/20"
                                        )}
                                    >
                                        <td className="py-2 px-3 text-xs font-medium whitespace-nowrap align-middle">
                                            {item.geography}
                                        </td>

                                        <td className="py-2 px-3 text-xs font-mono whitespace-nowrap align-middle">
                                            {item.selectedDepot}
                                        </td>

                                        <td className="py-2 px-3 align-middle">
                                            <div className="flex items-center gap-2 max-w-xs">
                                                <Select
                                                    value={currentValue}
                                                    onValueChange={value =>
                                                        changeDepotSourceMapHandler(
                                                            item.depotKey,
                                                            value
                                                        )
                                                    }
                                                    disabled={isDisabled}
                                                >
                                                    <SelectTrigger className="w-full h-9 text-sm">
                                                        <SelectValue />
                                                    </SelectTrigger>

                                                    <SelectContent>
                                                        {(sourcingDepots ?? []).map(depot => (
                                                            <SelectItem key={depot} value={depot}>
                                                                {depot}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>

                                                {isChanged && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 shrink-0"
                                                        onClick={() =>
                                                            resetDepotSourceMapHandler(item.depotKey)
                                                        }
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
            </div>
            <BusinessJustificationEdit 
                effectiveDate={effectiveDate}
                businessJustification={businessJustification}
                setBusinessJustification={setBusinessJustification}
                setEffectiveDate={setEffectiveDate}
            />
        </div>
    );
};

export default SourcingAmendmentEdit;