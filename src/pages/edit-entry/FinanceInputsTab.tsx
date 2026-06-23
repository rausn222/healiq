import { useMemo } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { IFinanceInput } from "@/../shared/types/finance-inputs";
import { ReceiptText } from "lucide-react";

interface IFinanceInputsTabProps {
    form: any;
    isReadOnly: boolean;
    financeInputs: IFinanceInput;
    financeInputsHandler: (name: keyof IFinanceInput, value: IFinanceInput[keyof IFinanceInput]) => void
}

export const FinanceInputsTab = ({form, isReadOnly, financeInputs, financeInputsHandler}: IFinanceInputsTabProps) => {
    
    const currentValue = useMemo(() => {
        const getSuffix = (type?: string) => {
            return type === "Percentage" ? "%" : "";
        };

        const formatValue = (value: string | number | null | undefined, type?: string) => {
            if (!value) return null;
            const suffix = getSuffix(type);
            return `${value} ${suffix}`.trim();
        };

        const financeInputs = form?.finance_team_inputs;

        const retailerMargin = formatValue(
            financeInputs?.retailer_margin,
            financeInputs?.retailer_margin_type
        );

        const rsMargin = formatValue(
            financeInputs?.rs_margin,
            financeInputs?.rs_margin_type
        );

        const priceOff = formatValue(
            financeInputs?.price_off,
            financeInputs?.price_off_type
        );

        return {
            mrp: financeInputs?.mrp ?? null,
            retailerMargin,
            rsMargin,
            priceOff,
            wrapperPrice: financeInputs?.wrapper_price ?? null,
        };

    }, [form]);


    return (
        <Card>
            <CardContent className="shadcn-card rounded-xl border bg-card border-card-border text-card-foreground shadow-sm">
                <CardHeader className="flex flex-col space-y-1.5 p-6 pb-3">
                    <div className="flex items-center gap-2">
                        <ReceiptText className="h-4 w-4 text-[#00b0d7]"/>
                        <p className="text-sm font-semibold">Finance Inputs</p>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                        Fields to be completed by the Network Planner. For percentage/number fields, select the input type first.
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
                                <TableCell className="text-sm font-medium">MRP</TableCell>
                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.mrp ?? (
                                        <span className="italic text-muted-foreground/50">__</span>
                                    )}
                                </TableCell>
                                <TableCell className="pr-4">
                                    <Input 
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="Enter value" min={0} step={0.01}
                                        name="mrp" value={financeInputs.mrp ?? ""}
                                        onChange={(e)=>{
                                            financeInputsHandler("mrp", e.target.value === "" ? null : Number(e.target.value))
                                        }}
                                        onWheel={(e) => {e.currentTarget.blur();}}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">Number</TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">Retailer Margin</TableCell>
                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.retailerMargin ?? (
                                        <span className="italic text-muted-foreground/50">__</span>
                                    )}
                                </TableCell>
                                <TableCell className="pr-4">
                                    <Input 
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 10" min={0} max={100} step={1}
                                        name="retailerMargin" value={financeInputs.retailerMargin ?? ""}
                                        onChange={(e)=>{
                                            financeInputsHandler("retailerMargin", e.target.value === "" ? null : Number(e.target.value))
                                        }}
                                        onWheel={(e) => {e.currentTarget.blur();}}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>
                                <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select 
                                        value={financeInputs.retailerMarginType}
                                        onValueChange={(value)=> financeInputsHandler("retailerMarginType", value)}
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue  />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Percentage">% Percentage</SelectItem>
                                            <SelectItem value="Number">Number</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">RS Margin</TableCell>
                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.rsMargin ?? (
                                        <span className="italic text-muted-foreground/50">__</span>
                                    )}
                                </TableCell>
                                <TableCell className="pr-4">
                                    <Input 
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 10" min={0} max={100} step={1}
                                        name="rsMargin" value={financeInputs.rsMargin ?? ""}
                                        onChange={(e)=>{
                                            financeInputsHandler("rsMargin", e.target.value === "" ? null : Number(e.target.value))
                                        }}
                                        onWheel={(e) => {e.currentTarget.blur();}}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>
                                <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select 
                                        value={financeInputs.rsMarginType}
                                        onValueChange={(value)=> financeInputsHandler("rsMarginType", value)}
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue  />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Percentage">% Percentage</SelectItem>
                                            <SelectItem value="Number">Number</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium">Price Off</TableCell>
                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.priceOff ?? (
                                        <span className="italic text-muted-foreground/50">__</span>
                                    )}
                                </TableCell>
                                <TableCell className="pr-4">
                                    <Input 
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="0 - 10" min={0} max={100} step={1}
                                        name="priceOff" value={financeInputs.priceOff ?? ""}
                                        onChange={(e)=>{
                                            financeInputsHandler("priceOff", e.target.value === "" ? null : Number(e.target.value))
                                        }}
                                        onWheel={(e) => {e.currentTarget.blur();}}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>
                                <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <Select 
                                        value={financeInputs.priceOffType}
                                        onValueChange={(value)=> financeInputsHandler("priceOffType", value)}
                                        disabled={isReadOnly}
                                    >
                                        <SelectTrigger className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm w-36">
                                            <SelectValue  />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Percentage">% Percentage</SelectItem>
                                            <SelectItem value="Number">Number</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>

                            <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                <TableCell className="text-sm font-medium leading-tight">
                                    Price to be printed on
                                    <br/>
                                    wrapper by Factory
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground tabular-nums">
                                    {currentValue?.wrapperPrice ?? (
                                        <span className="italic text-muted-foreground/50">__</span>
                                    )}
                                </TableCell>
                                <TableCell className="pr-4">
                                    <Input 
                                        type="number"
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-8 text-sm"
                                        placeholder="Enter value" min={0} step={0.01}
                                        name="printedPrice" value={financeInputs.wrapperPrice ?? ""}
                                        onChange={(e)=>{
                                            financeInputsHandler("wrapperPrice", e.target.value === "" ? null : Number(e.target.value))
                                        }}
                                        onWheel={(e) => {e.currentTarget.blur();}}
                                        readOnly={isReadOnly}
                                    />
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">Number</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
