import React from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { ReadOnlyField } from "@/helpers/edit-entry/edit-entry-helper";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PREDECESSOR_TOOLTIP_MESSAGE } from "@/lib/constants";

interface ProductDetailsTabProps {
    form: any;
    entry: any;
    isReadOnly: boolean;
    updateField: (key: string, value: any) => void;
    savePredecessorButton?: React.ReactNode;
}

export const ProductDetailsTab: React.FC<ProductDetailsTabProps> = ({
    form,
    entry,
    isReadOnly,
    updateField,
    savePredecessorButton,
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                        Product Classification
                    </h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ReadOnlyField label="Basepack" value={form.basepack} testId="input-basepack" />
                    <ReadOnlyField
                        label="Basepack Description"
                        value={form.basepackDescription}
                        testId="input-basepack-description"
                    />
                    <ReadOnlyField
                        label="BG"
                        value={form.bgDescription || form.bg}
                        testId="input-bg"
                    />
                    <ReadOnlyField
                        label="Profit Centre"
                        value={form.profitCentre}
                        testId="input-profit-centre"
                    />
                    <ReadOnlyField
                        label="Sales Category"
                        value={form.salesCategoryDescription || form.salesCategory}
                        testId="input-sales-category"
                    />
                    <ReadOnlyField label="Small C" value={form.smallC} testId="input-small-c" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                        Brand & References
                    </h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ReadOnlyField
                        label="Brand"
                        value={form.brandName || form.brand}
                        testId="input-brand"
                    />
                    <ReadOnlyField label="Format" value={form.format} testId="input-format" />
                    {(() => {
                        const isRelaunchCBU = form?.typeOfNetwork?.startsWith("REL-") || entry?.network_type_code?.startsWith("REL-");
                        const hasPredecessors = Array.isArray(entry?.list_predecessors) && entry.list_predecessors.length > 0;

                        const handlePredecessorChange = (value: string) => {
                            updateField("predecessorCode", value);
                            updateField("copyCbu", value);
                        };

                        if (isRelaunchCBU && !isReadOnly) {
                            const fallbackPredecessors = form.predecessorCode
                                ? [{ code: form.predecessorCode, material_description: form.predecessorCode }]
                                : [];
                            const predecessorOptions = hasPredecessors
                                ? entry.list_predecessors
                                : fallbackPredecessors;

                            const allOptions = form.predecessorCode && hasPredecessors
                                ? Array.from(new Map([
                                    [{ code: form.predecessorCode, material_description: form.predecessorCode }],
                                    ...entry.list_predecessors.map((item: any) => [item])
                                ].flat().map((item: any) => [item.code, item]))).map(([, item]) => item)
                                : predecessorOptions;

                            return (
                                <div className="space-y-2">
                                    <label htmlFor="predecessor-code-select" className="text-sm font-medium">Predecessor Code</label>
                                    <div className="flex gap-2 items-end">
                                        <div className="flex-1">
                                            <Select value={form.predecessorCode || ""} onValueChange={handlePredecessorChange}>
                                                <SelectTrigger id="predecessor-code-select" data-testid="select-predecessor-code">
                                                    <SelectValue placeholder="Select predecessor code" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {allOptions.map((item: any) => {
                                                        const label = item?.code
                                                            ? `${item.code}: ${item.material_description || ""}`.trim()
                                                            : String(item);

                                                        return (
                                                            <SelectItem key={item?.code || String(item)} value={item?.code || String(item)}>
                                                                {label}
                                                            </SelectItem>
                                                        );
                                                    })}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {savePredecessorButton}
                                    </div>
                                </div>
                            );
                        }

                        // Show tooltip only when isReadOnly is false (in edit mode) and not a Relaunch CBU
                        if (!isReadOnly && !isRelaunchCBU) {
                            return (
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div>
                                                <ReadOnlyField label="Predecessor Code" value={form.predecessorCode} testId="input-predecessor-code" />
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">
                                            {PREDECESSOR_TOOLTIP_MESSAGE}
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            );
                        }

                        return <ReadOnlyField label="Predecessor Code" value={form.predecessorCode} testId="input-predecessor-code" />;
                    })()}
                    <ReadOnlyField
                        label="Successor Code"
                        value={form.successorCode}
                        testId="input-successor-code"
                    />
                    <ReadOnlyField
                        label="Header Code"
                        value={form.headerCode}
                        testId="input-header-code"
                    />
                    <ReadOnlyField
                        label="CSD Index No."
                        value={form.csdIndexNo}
                        testId="input-csd-index"
                    />
                </CardContent>
            </Card>
        </div>
    );
};
