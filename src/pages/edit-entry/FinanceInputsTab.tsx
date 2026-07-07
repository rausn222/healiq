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
    TFieldType,
} from "@/../shared/types/finance-inputs";
import { ReceiptText } from "lucide-react";
import {  FormField } from "@/helpers/edit-entry/edit-entry-helper";
import { formatDateForInput } from "@/utils/paidbible_utils";

interface IFinanceInputsTabProps {
    form: any;
    isReadOnly: boolean;
    financeInputs: IFinanceInput;
    financeInputsHandler: (
        name: keyof IFinanceInput,
        value: IFinanceInput[keyof IFinanceInput]
    ) => void;
}

export const FinanceInputsTab = ({form, isReadOnly, financeInputs, financeInputsHandler}: IFinanceInputsTabProps) => {

    const launchType = new Set(["LAU-NL"]);
    const reLaunchType = new Set(["REL-BAPC", "REL-BFPC", "REL-CCC", "REL-GC", "REL-OAC", "REL-OFC", "REL-OPC", "REL-PC"]);
    const childParentType = new Set(["CPPCC-FCP"]);
    const transitTrialType = new Set(["TT-QPRCRP"]);

    const networkType = useMemo(() => {
        return form?.network_type ?? null;
    }, [form]);

    const onChangeHandler = (name: keyof IFinanceInput, value: IFinanceInput[keyof IFinanceInput]) => {
        financeInputsHandler(name, value);
    }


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
                                    <span className="italic text-muted-foreground/50">__</span>
                                </TableCell>

                                <TableCell className="pr-4">
                                    <FormField label="" hint="">
                                        <Input 
                                            type="number"
                                            className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                            placeholder="Enter value" min={0} step={0.01}
                                            name="mrp" value={financeInputs.mrp ?? ""}
                                            onChange={(e)=> onChangeHandler("mrp", e.target.value)}
                                            onWheel={(e) => {e.currentTarget.blur();}}
                                            readOnly={isReadOnly}
                                        />
                                    </FormField>
                                </TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Number</div>
                                </TableCell>
                            </TableRow>
                            {(childParentType.has(networkType) || launchType.has(networkType) || reLaunchType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Retailer Margin</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="number"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="0 - 10" min={0} max={100} step={1}
                                                name="retailer_margin" value={financeInputs.retailer_margin ?? ""}
                                                onChange={(e)=>{
                                                    onChangeHandler("retailer_margin", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                        <Select 
                                            value={financeInputs.retailer_margin_type}
                                            onValueChange={(value)=> onChangeHandler("retailer_margin_type", value)}
                                            disabled={isReadOnly}
                                        >
                                            <SelectTrigger className="w-36 h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50">
                                                <SelectValue  />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="percentage">% Percentage</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                </TableRow>
                            )}
                            {(childParentType.has(networkType) || launchType.has(networkType) || reLaunchType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">RS Margin</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="number"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="0 - 10" min={0} max={100} step={1}
                                                name="rs_margin" value={financeInputs.rs_margin ?? ""}
                                                onChange={(e)=>{
                                                    onChangeHandler("rs_margin", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                        <Select 
                                            value={financeInputs.rs_margin_type}
                                            onValueChange={(value)=> onChangeHandler("rs_margin_type", value)}
                                            disabled={isReadOnly}
                                        >
                                            <SelectTrigger className="w-36 h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50">
                                                <SelectValue  />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="percentage">% Percentage</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                </TableRow> 
                            )}

                            {(launchType.has(networkType) || reLaunchType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Price Off</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="number"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="0 - 10" min={0} max={100} step={1}
                                                name="price_off" value={financeInputs.price_off ?? ""}
                                                onChange={(e)=>{
                                                    onChangeHandler("price_off", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                        <Select 
                                            value={financeInputs.price_off_type}
                                            onValueChange={(value)=> onChangeHandler("price_off_type", value)}
                                            disabled={isReadOnly}
                                        >
                                            <SelectTrigger className="w-36 h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50">
                                                <SelectValue  />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="percentage">% Percentage</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                </TableRow> 
                            )}
                            {(launchType.has(networkType) || reLaunchType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Price to be printed on <br /> wrapper by Factory</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="number"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value" step={1}
                                                name="wrapper_price" value={financeInputs.wrapper_price ?? ""}
                                                onChange={(e)=>{
                                                    onChangeHandler("wrapper_price", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Number</div>
                                    </TableCell>
                                </TableRow> 
                            )}
                            {(transitTrialType.has(networkType) || childParentType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Production Activation</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="Date"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                name="production_activation" value={formatDateForInput(financeInputs.production_activation) ?? null}
                                                onChange={(e)=>{
                                                    onChangeHandler("production_activation", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Date</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            
                            {(transitTrialType.has(networkType) || childParentType.has(networkType)) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Invoicing Activation</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="Date"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                name="invoicing_activation" value={formatDateForInput(financeInputs.invoicing_activation) ?? null}
                                                onChange={(e)=>{
                                                    onChangeHandler("invoicing_activation", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Date</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Production End Date</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="Date"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                name="production_end_date" value={formatDateForInput(financeInputs.production_end_date) ?? null}
                                                onChange={(e)=>{
                                                    onChangeHandler("production_end_date", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Date</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Invoicing End Date</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="Date"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                name="invoicing_end_date" value={formatDateForInput(financeInputs.invoicing_end_date) ?? null}
                                                onChange={(e)=>{
                                                    onChangeHandler("invoicing_end_date", e.target.value)
                                                }}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Date</div>
                                    </TableCell>
                                </TableRow> 
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">RS Type</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="rs_type" value={financeInputs.rs_type ?? ""}
                                                onChange={(e)=> onChangeHandler("rs_type", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child Item Packed with Parent</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_item_packed_with_parent" value={financeInputs.child_item_packed_with_parent ?? ""}
                                                onChange={(e)=> onChangeHandler("child_item_packed_with_parent", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )} 
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Free Units per Case</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="free_units_per_case" value={financeInputs.free_units_per_case ?? ""}
                                                onChange={(e)=> onChangeHandler("free_units_per_case", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Offer MRP</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="offer_mrp" value={financeInputs.offer_mrp ?? ""}
                                                onChange={(e)=> onChangeHandler("offer_mrp", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}

                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Offer Quantity</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="offer_qty" value={financeInputs.offer_qty ?? ""}
                                                onChange={(e)=> onChangeHandler("offer_qty", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}                            

                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child Lot Code Mrp</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_lot_code_mrp" value={financeInputs.child_lot_code_mrp ?? ""}
                                                onChange={(e)=> onChangeHandler("child_lot_code_mrp", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}                           

                            
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child CBU Code</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_cbu_code" value={financeInputs.child_cbu_code ?? ""}
                                                onChange={(e)=> onChangeHandler("child_cbu_code", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child Description</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_description" value={financeInputs.child_description ?? ""}
                                                onChange={(e)=> onChangeHandler("child_description", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child Region</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_region" value={financeInputs.child_region ?? ""}
                                                onChange={(e)=> onChangeHandler("child_region", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow> 
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Child Channel</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="child_channel" value={financeInputs.child_channel ?? ""}
                                                onChange={(e)=> onChangeHandler("child_channel", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Ratio</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="text"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="1:1"
                                                name="ratio" value={financeInputs.ratio ?? ""}
                                                onChange={(e)=> onChangeHandler("ratio", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">string</div>
                                    </TableCell>
                                </TableRow>
                            )}              
                            {childParentType.has(networkType) && (
                                <TableRow className="px-6 py-3 border-b border-border/50 items-center hover:bg-muted/20">
                                    <TableCell className="text-sm font-medium">Transfer Price</TableCell>
                                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                                        <span className="italic text-muted-foreground/50">__</span>
                                    </TableCell>
                                    <TableCell className="pr-4">
                                        <FormField label="" hint="">
                                            <Input 
                                                type="number"
                                                className="w-full h-8 rounded-md border px-3 text-sm focus-visible:ring-2 disabled:opacity-50 placeholder:text-muted-foreground"
                                                placeholder="Enter value"
                                                name="transfer_price" value={financeInputs.transfer_price ?? ""}
                                                onChange={(e)=> onChangeHandler("transfer_price", e.target.value)}
                                                onWheel={(e) => {e.currentTarget.blur();}}
                                                readOnly={isReadOnly}
                                            />
                                        </FormField>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <div className="flex w-36 h-8 items-center rounded-md border bg-muted px-3 text-sm text-muted-foreground opacity-50">Number</div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};