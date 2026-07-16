import { useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
    IFinanceFieldConfig, IFinanceInput,
    IFinanceInputsTabProps, TFieldType,
    TFinanceFieldVisibility, TFinanceValue
} from "@/../shared/types/finance-inputs";
import { 
    LAUNCH_TYPES, RE_LAUNCH_TYPES, 
    CHILD_PARENT_TYPES, TRANSIT_TRIAL_TYPES,
    FINANCE_FIELD_CONFIGS
} from "@/lib/constants";
import { ReceiptText } from "lucide-react";
import {  FormField } from "@/helpers/edit-entry/edit-entry-helper";
import { formatDateForInput } from "@/utils/paidbible_utils";
import clsx from "clsx";


const hasNetworkType = (networkTypes: Set<string>, networkType: string | null): boolean => networkTypes.has(networkType ?? "");
const isLaunchOrRelaunch = (networkType: string | null): boolean => hasNetworkType(LAUNCH_TYPES, networkType) || hasNetworkType(RE_LAUNCH_TYPES, networkType);
const isChildParent = (networkType: string | null): boolean => hasNetworkType(CHILD_PARENT_TYPES, networkType);
const isTransitTrial = (networkType: string | null): boolean => hasNetworkType(TRANSIT_TRIAL_TYPES, networkType);


const PercentageOrNumberSelect = ({
    value,
    disabled,
    onChange,
}: {
    value: TFieldType;
    disabled: boolean;
    onChange: (value: TFieldType) => void;
}) => {
    return (
        <Select value={value} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="percentage">% Percentage</SelectItem>
                <SelectItem value="number">Number</SelectItem>
            </SelectContent>
        </Select>
    );
};



const getFieldValue = (financeInputs: IFinanceInput, field: IFinanceFieldConfig): string | number => {
    const value = financeInputs[field.name];
    if (field.inputType === "date") {
        return formatDateForInput(value as Date | string | null | undefined);
    }
    return (value ?? "") as string | number;
};







export const getFinanceFieldConfigs = (
  networkType: string | null
): IFinanceFieldConfig[] => {
    const launchOrRelaunch = isLaunchOrRelaunch(networkType);
    const childParent = isChildParent(networkType);

    const visibilityMap: Record<TFinanceFieldVisibility, boolean> = {
        always: true,
        commonMargin: childParent || launchOrRelaunch,
        launchOrRelaunch,
        activation: isTransitTrial(networkType) || childParent,
        childParent,
    };

    return FINANCE_FIELD_CONFIGS.map((field) => ({
        ...field,
        show: visibilityMap[field.visibleFor],
    }));
};



const hasValue = (value: TFinanceValue): boolean => {
  return value !== null && value !== undefined && value !== "";
};

const isPercentageType = (value: unknown): boolean => {
  return value === "percentage";
};



const getCurrentValue = (form: any, field: IFinanceFieldConfig): string | number => {
    const apiFinanceInputs = form?.finance_team_inputs ?? {};
    const value = apiFinanceInputs[field.name];
    if (!hasValue(value)) return "-";
    if (field.inputType === "date") {
        return formatDateForInput(value as Date | string | null | undefined) || "-";
    }
    const percentageSymbol = field.typeSelectorName && isPercentageType(apiFinanceInputs[field.typeSelectorName]) ? "%" : "";
    return `${value}${percentageSymbol}`;
};


const isNumeric = (value: unknown): boolean => {
    if (value === null || value === "") return false;
    return Number.isFinite(Number(value));
};


const isPercentage = (value: unknown): boolean => {
    if (!isNumeric(value)) return false;
    const numericValue = Number(value);
    if (numericValue < 0) return false;
    if (numericValue > 100) return false;
    return true;
};


const clampPercentageValue = (value: string | number): string | number => {
    const numericValue = Number(value);
    if (value === "" || !Number.isFinite(numericValue)) return value;
    if (numericValue < 0) return 0;
    if (numericValue > 100) return 100
    return value;
};


export const FinanceInputsTab = ({
    form,
    isReadOnly,
    financeInputs,
    financeInputsHandler,
}: IFinanceInputsTabProps) => {
    const networkType = form?.network_type ?? null;

    const visibleFields = useMemo(() => {
        return getFinanceFieldConfigs(networkType).filter((field) => field.show);
    }, [networkType]);

    
    const getFieldPlaceholder = useCallback((field: IFinanceFieldConfig): string => {
        if(field.name === "ratio") return "1:1";
        if(field.name === "retailer_margin") return financeInputs.retailer_margin_type === "percentage" ? "0-100" : "Enter value";
        if(field.name === "rs_margin") return financeInputs.rs_margin_type === "percentage" ? "0-100" : "Enter value";
        if(field.name === "price_off") return financeInputs.price_off_type === "percentage" ? "0-100" : "Enter value";
        return "Enter value";
    },[financeInputs]);

    const parseFinanceInputValue = useCallback((value: string, field: IFinanceFieldConfig): string | number => {

        if (field.inputType === "number") {
            if(field.name === "retailer_margin" || field.name === "rs_margin" || field.name === "price_off"){
                return value;
            }
            return value === "" ? "" : Number(value);
        }
        return value;
    },[
        financeInputs.retailer_margin_type,
        financeInputs.rs_margin_type,
        financeInputs.price_off_type,
    ]);


    const onChangeHandler = useCallback((name: keyof IFinanceInput, value: IFinanceInput[keyof IFinanceInput]) => {
        if (value === null || value === "") {
            financeInputsHandler(name, value);
            return;
        }

        if (name === "retailer_margin" && financeInputs.retailer_margin_type === "percentage" && !isPercentage(value)) return;
        if (name === "rs_margin" && financeInputs.rs_margin_type === "percentage" && !isPercentage(value)) return;
        if (name === "price_off" && financeInputs.price_off_type === "percentage" && !isPercentage(value)) return;

        
        if (name === "retailer_margin_type" && value === "percentage") {
            financeInputsHandler(
                "retailer_margin",
                clampPercentageValue(financeInputs.retailer_margin)
            );

            financeInputsHandler("retailer_margin_type", value);
            return;
        }

        if (name === "rs_margin_type" && value === "percentage") {
            financeInputsHandler(
                "rs_margin",
                clampPercentageValue(financeInputs.rs_margin)
            );

            financeInputsHandler("rs_margin_type", value);
            return;
        }

        if (name === "price_off_type" && value === "percentage") {
            financeInputsHandler(
                "price_off",
                clampPercentageValue(financeInputs.price_off)
            );

            financeInputsHandler("price_off_type", value);
            return;
        }

        financeInputsHandler(name, value);
    },
    [
        financeInputs.retailer_margin,
        financeInputs.retailer_margin_type,
        financeInputs.rs_margin,
        financeInputs.rs_margin_type,
        financeInputs.price_off,
        financeInputs.price_off_type,
        financeInputsHandler,
    ]
);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <ReceiptText className="h-5 w-5" />
                    <div>
                        <h3 className="text-lg font-semibold">Finance Inputs</h3>
                        <p className="text-sm text-muted-foreground">Fields to be completed by the Network Planner. For percentage/number fields, select the input type first.</p>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Field</TableHead>
                        <TableHead>Current Value</TableHead>
                        <TableHead>Manual Input</TableHead>
                        <TableHead>Type</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {visibleFields.map((field) => (
                            <TableRow key={field.name}>
                                <TableCell>
                                    {field.label}
                                    {field.label === "MRP" && <span className="text-red-700 ml-1">*</span>}
                                </TableCell>

                                <TableCell>{getCurrentValue(form, field)}</TableCell>

                                <TableCell>
                                    <FormField label="" hint="">
                                        <Input
                                            type={field.inputType ?? "text"}
                                            value={getFieldValue(financeInputs, field)}
                                            onChange={(e) => onChangeHandler(
                                                field.name,
                                                parseFinanceInputValue(e.target.value, field)
                                            )}
                                            onWheel={(e) => {e.currentTarget.blur();}}
                                            readOnly={isReadOnly} placeholder={getFieldPlaceholder(field)}
                                        />
                                    </FormField>
                                    
                                </TableCell>

                                <TableCell>
                                    {field.typeSelectorName ? (
                                        <PercentageOrNumberSelect
                                            value={financeInputs[field.typeSelectorName] as
                                                | "percentage"
                                                | "number"
                                            }
                                            disabled={isReadOnly}
                                            onChange={(value) =>
                                                onChangeHandler(field.typeSelectorName!, value)
                                            }
                                        />
                                    ) : (
                                        <span className={clsx(
                                            "flex justify-center items-center h-8 w-36 rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-sm",
                                            isReadOnly && "cursor-not-allowed opacity-50"
                                        )}>{field.displayType}</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};