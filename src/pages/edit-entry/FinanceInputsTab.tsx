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
    IFinanceInput,
    NumericValue,
    TFieldType,
} from "@/../shared/types/finance-inputs";
import { ReceiptText } from "lucide-react";
import clsx from "clsx";

interface IFinanceInputsTabProps {
    form: any;
    isReadOnly: boolean;
    financeInputs: IFinanceInput;
    financeInputsHandler: (
        name: keyof IFinanceInput,
        value: IFinanceInput[keyof IFinanceInput]
    ) => void;
}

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

const clampPercentageValue = (value: NumericValue): NumericValue => {
    if (value === null || value === "") return value;

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) return value;
    if (numericValue < 0) return 0;
    if (numericValue > 100) return 100;

    return value;
};

export const FinanceInputsTab = ({
    form,
    isReadOnly,
    financeInputs,
    financeInputsHandler,
}: IFinanceInputsTabProps) => {
    const currentValue = useMemo(() => {
        const getSuffix = (type?: string) => {
            return type === "Percentage" ? "%" : "";
        };

        const formatValue = (
            value: string | number | null | undefined,
            type?: string
        ) => {
            if (value === null || value === undefined || value === "") {
                return null;
            }

            const suffix = getSuffix(type);
            return `${value} ${suffix}`.trim();
        };

        const financeTeamInputs = form?.finance_team_inputs;

        const retailerMargin = formatValue(
            financeTeamInputs?.retailer_margin,
            financeTeamInputs?.retailer_margin_type
        );

        const rsMargin = formatValue(
            financeTeamInputs?.rs_margin,
            financeTeamInputs?.rs_margin_type
        );

        const priceOff = formatValue(
            financeTeamInputs?.price_off,
            financeTeamInputs?.price_off_type
        );

        return {
            mrp: financeTeamInputs?.mrp ?? null,
            retailerMargin,
            rsMargin,
            priceOff,
            wrapperPrice: financeTeamInputs?.wrapper_price ?? null,
        };
    }, [form]);

    const onChangeHandler = useCallback(
        <K extends keyof IFinanceInput>(
            name: K,
            value: IFinanceInput[K]
        ) => {
            if (value === null || value === "") {
                financeInputsHandler(name, value);
                return;
            }

            if (
                name === "retailerMargin" &&
                financeInputs.retailerMarginType === "Percentage" &&
                !isPercentage(value)
            ) {
                return;
            }

            if (
                name === "rsMargin" &&
                financeInputs.rsMarginType === "Percentage" &&
                !isPercentage(value)
            ) {
                return;
            }

            if (
                name === "priceOff" &&
                financeInputs.priceOffType === "Percentage" &&
                !isPercentage(value)
            ) {
                return;
            }

            if (name === "retailerMarginType" && value === "Percentage") {
                financeInputsHandler(
                    "retailerMargin",
                    clampPercentageValue(financeInputs.retailerMargin)
                );
            }

            if (name === "rsMarginType" && value === "Percentage") {
                financeInputsHandler(
                    "rsMargin",
                    clampPercentageValue(financeInputs.rsMargin)
                );
            }

            if (name === "priceOffType" && value === "Percentage") {
                financeInputsHandler(
                    "priceOff",
                    clampPercentageValue(financeInputs.priceOff)
                );
            }

            financeInputsHandler(name, value);
        },
        [
            financeInputs.retailerMargin,
            financeInputs.retailerMarginType,
            financeInputs.rsMargin,
            financeInputs.rsMarginType,
            financeInputs.priceOff,
            financeInputs.priceOffType,
            financeInputsHandler,
        ]
    );

    return (
        <Card>
            <CardContent className="shadcn-card rounded-xl border bg-card border-card-border text-card-foreground shadow-sm">
                <CardHeader className="flex flex-col space-y-1.5 p-6 pb-3">
                    <div className="flex items-center gap-2">
                        <ReceiptText className="h-4 w-4 text-[#00b0d7]" />
                        <p className="text-sm font-semibold">Finance Inputs</p>
                    </div>

                    <div className="text-[11px] text-muted-foreground mt-0.5">
                        Fields to be completed by the Network Planner. For
                        percentage/number fields, select the input type first.
                    </div>
                </CardHeader>

                <div className="p-6 pt-0 px-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="px-6 py-1 bg-muted/40 border-y border-border/60 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                                <TableHead>Field</TableHead>
                                <TableHead>Current Value</TableHead>
                                <TableHead>Manual Input</TableHead>
                                <TableHead>Type</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="flex iten-centers text-sm font-medium gap-2">
                                    MRP <span className="text-red-600">*</span>
                                </TableCell>

                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.mrp ?? (
                                        <span className="italic text-muted-foreground/50">
                                            __
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="pr-4">
                                    <Input
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="Enter value"
                                        min={0}
                                        step={0.01}
                                        name="mrp"
                                        value={financeInputs.mrp ?? ""}
                                        onChange={(e) => {
                                            onChangeHandler(
                                                "mrp",
                                                e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value)
                                            );
                                        }}
                                        onWheel={(e) => {
                                            e.currentTarget.blur();
                                        }}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>

                                <TableCell className="pr-4 border-b border-border/50 items-center hover:bg-muted/20">
                                    <span className={clsx(
                                        "flex justify-center items-center h-8 w-36 rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-sm",
                                        isReadOnly && "cursor-not-allowed opacity-50"
                                    )}>Number</span>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">
                                    Retailer Margin
                                </TableCell>

                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.retailerMargin ?? (
                                        <span className="italic text-muted-foreground/50">
                                            __
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="pr-4">
                                    <Input
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 100"
                                        min={0}
                                        max={100}
                                        step={1}
                                        name="retailerMargin"
                                        value={financeInputs.retailerMargin ?? ""}
                                        onChange={(e) => {
                                            onChangeHandler(
                                                "retailerMargin",
                                                e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value)
                                            );
                                        }}
                                        onWheel={(e) => {
                                            e.currentTarget.blur();
                                        }}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>

                                <TableCell className="pr-4 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select
                                        value={financeInputs.retailerMarginType}
                                        onValueChange={(value) =>
                                            onChangeHandler(
                                                "retailerMarginType",
                                                value as TFieldType
                                            )
                                        }
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="Percentage">
                                                % Percentage
                                            </SelectItem>
                                            <SelectItem value="Number">
                                                Number
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">
                                    RS Margin
                                </TableCell>

                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.rsMargin ?? (
                                        <span className="italic text-muted-foreground/50">
                                            __
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="pr-4">
                                    <Input
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 100"
                                        min={0}
                                        max={100}
                                        step={1}
                                        name="rsMargin"
                                        value={financeInputs.rsMargin ?? ""}
                                        onChange={(e) => {
                                            onChangeHandler(
                                                "rsMargin",
                                                e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value)
                                            );
                                        }}
                                        onWheel={(e) => {
                                            e.currentTarget.blur();
                                        }}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>

                                <TableCell className="pr-4 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select
                                        value={financeInputs.rsMarginType}
                                        onValueChange={(value) =>
                                            onChangeHandler(
                                                "rsMarginType",
                                                value as TFieldType
                                            )
                                        }
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="Percentage">
                                                % Percentage
                                            </SelectItem>
                                            <SelectItem value="Number">
                                                Number
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">
                                    Price Off
                                </TableCell>

                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.priceOff ?? (
                                        <span className="italic text-muted-foreground/50">
                                            __
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="pr-4">
                                    <Input
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 100"
                                        min={0}
                                        max={100}
                                        step={1}
                                        name="priceOff"
                                        value={financeInputs.priceOff ?? ""}
                                        onChange={(e) => {
                                            onChangeHandler(
                                                "priceOff",
                                                e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value)
                                            );
                                        }}
                                        onWheel={(e) => {
                                            e.currentTarget.blur();
                                        }}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>

                                <TableCell className="pr-4 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select
                                        value={financeInputs.priceOffType}
                                        onValueChange={(value) =>
                                            onChangeHandler(
                                                "priceOffType",
                                                value as TFieldType
                                            )
                                        }
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectItem value="Percentage">
                                                % Percentage
                                            </SelectItem>
                                            <SelectItem value="Number">
                                                Number
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium leading-tight">
                                    Price to be printed on
                                    <br />
                                    wrapper by Factory
                                </TableCell>

                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.wrapperPrice ?? (
                                        <span className="italic text-muted-foreground/50">
                                            __
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="pr-4">
                                    <Input
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="Enter value"
                                        min={0}
                                        step={0.01}
                                        name="wrapperPrice"
                                        value={financeInputs.wrapperPrice ?? ""}
                                        onChange={(e) => {
                                            onChangeHandler(
                                                "wrapperPrice",
                                                e.target.value === ""
                                                    ? null
                                                    : Number(e.target.value)
                                            );
                                        }}
                                        onWheel={(e) => {
                                            e.currentTarget.blur();
                                        }}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>

                                <TableCell className="pr-4 border-b border-border/50 items-center hover:bg-muted/20">
                                    <span className={clsx(
                                        "flex justify-center items-center h-8 w-36 rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-sm",
                                        isReadOnly && "cursor-not-allowed opacity-50"
                                    )}>Number</span>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};