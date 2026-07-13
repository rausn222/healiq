import React from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { ReadOnlyField } from "@/helpers/edit-entry/edit-entry-helper";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { PREDECESSOR_TOOLTIP_MESSAGE } from "@/lib/constants";

interface PredecessorFieldProps {
    form: any;
    entry: any;
    isReadOnly: boolean;
    updateField: (key: string, value: any) => void;
    savePredecessorButton?: React.ReactNode;
}

function PredecessorField({ form, entry, isReadOnly, updateField, savePredecessorButton }: Readonly<PredecessorFieldProps>) {
    const [predecessorSearch, setPredecessorSearch] = React.useState("");
    const [isPredecessorOpen, setIsPredecessorOpen] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const lastSelectedRef = React.useRef<string | null>(null);

    const isRelaunchCBU = form?.typeOfNetwork?.startsWith("REL-") || entry?.network_type_code?.startsWith("REL-");
    const hasPredecessors = Array.isArray(entry?.list_predecessors) && entry.list_predecessors.length > 0;

    const fallbackPredecessors = form.predecessorCode
        ? [{ code: form.predecessorCode, material_description: form.predecessorCode }]
        : [];

    const predecessorOptions = hasPredecessors ? entry.list_predecessors : fallbackPredecessors;

    const allOptions = form.predecessorCode && hasPredecessors
        ? Array.from(new Map([
            [{ code: form.predecessorCode, material_description: form.predecessorCode }],
            ...entry.list_predecessors.map((item: any) => [item])
        ].flat().map((item: any) => [item.code, item]))).map(([, item]) => item)
        : predecessorOptions;

    const normalizedSearchTerm = predecessorSearch.trim().toLowerCase();
    const filteredOptions = normalizedSearchTerm
        ? allOptions.filter((item: any) => {
            const optionCode = item?.code ? String(item.code) : String(item);
            return optionCode.toLowerCase().includes(normalizedSearchTerm);
        })
        : allOptions;

    const showConditionalChevron = isPredecessorOpen ? <ChevronUp className="ml-2 h-4 w-4 opacity-60" /> : <ChevronDown className="ml-2 h-4 w-4 opacity-60" />;

    const handlePredecessorSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPredecessorSearch(event.target.value);
        setIsPredecessorOpen(true);
    };

    const handlePredecessorChange = (value: string) => {
        if (lastSelectedRef.current === value) return;
        lastSelectedRef.current = value;

        updateField("predecessorCode", value);
        updateField("copyCbu", value);
        setPredecessorSearch("");
        setIsPredecessorOpen(false);

        setTimeout(() => {
            lastSelectedRef.current = null;
        }, 0);
    };

    if (isRelaunchCBU && !isReadOnly) {
        return (
            <div className="space-y-2">
                <label htmlFor="predecessor-code-select" className="text-sm font-medium">Predecessor Code</label>
                <div className="flex gap-2 items-end">
                    <div className="flex-1">
                        <div className="relative">
                            <button
                                id="predecessor-code-select"
                                type="button"
                                className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-left"
                                data-testid="select-predecessor-code"
                                onClick={() => {
                                    setIsPredecessorOpen((current) => !current);
                                    requestAnimationFrame(() => inputRef.current?.focus());
                                }}
                            >
                                <span className="truncate">{form.predecessorCode || "Select predecessor code"}</span>
                                {showConditionalChevron}
                            </button>
                            <div className={`${isPredecessorOpen ? "" : "hidden"} absolute z-50 mt-1 w-full rounded-md border bg-popover p-2 shadow-md`}>
                                <div className="space-y-2">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={predecessorSearch}
                                        onChange={handlePredecessorSearchChange}
                                        onKeyDown={(event) => event.stopPropagation()}
                                        onKeyUp={(event) => event.stopPropagation()}
                                        onMouseDown={(event) => event.stopPropagation()}
                                        placeholder="Search predecessor code"
                                        className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
                                        data-testid="input-predecessor-search"
                                    />
                                    <div className="max-h-48 overflow-y-auto">
                                        {filteredOptions.length > 0 ? (
                                            filteredOptions.map((item: any) => {
                                                const label = item?.code
                                                    ? `${item.code}: ${item.material_description || ""}`.trim()
                                                    : String(item);

                                                return (
                                                    <button
                                                        key={item?.code || String(item)}
                                                        type="button"
                                                        data-testid={`select-item-${item?.code || String(item)}`}
                                                        className="flex w-full items-center rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                                                        onMouseDown={(event) => {
                                                            event.preventDefault();
                                                            handlePredecessorChange(item?.code || String(item));
                                                        }}
                                                        onClick={() => handlePredecessorChange(item?.code || String(item))}
                                                    >
                                                        <span className="flex items-center gap-2 w-full">
                                                            <span className="flex-shrink-0 w-6 flex items-center justify-center">
                                                                {String(form.predecessorCode) === String(item?.code) ? (
                                                                    <Check className="h-4 w-4 text-[#0d8ecf]" />
                                                                ) : (
                                                                    <span className="w-4" />
                                                                )}
                                                            </span>
                                                            <span className="truncate">{label}</span>
                                                        </span>
                                                    </button>
                                                );
                                            })
                                        ) : (
                                            <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                                No matching predecessor codes
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {savePredecessorButton}
                </div>
            </div>
        );
    }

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
}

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
                    <PredecessorField
                        form={form}
                        entry={entry}
                        isReadOnly={isReadOnly}
                        updateField={updateField}
                        savePredecessorButton={savePredecessorButton}
                    />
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
