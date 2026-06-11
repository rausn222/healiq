import { useMemo, useState, Fragment } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { apiFetch } from "@/services/api";
import { Skeleton  } from "@mui/material";
import { TitleCell } from "@/components/Tooltips";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
    ShieldCheck, RefreshCcw, Send, BadgeX, BadgeCheck, ShieldAlert, 
    CircleCheck, CircleAlert, ChevronDown, ChevronRight, CircleX
} from "lucide-react";
import {IActiveDialogBasepack, TBasepackRowId} from "@/../shared/types/overview";
import {formatDate} from "@/utils/paidbible_utils";
import clsx from "clsx";

interface ActivationCheckDialogProps{
    bpId: TBasepackRowId | null;
    onOpenChange: () => void;
}


const ActivationCheckDialog = ({bpId, onOpenChange}: Readonly<ActivationCheckDialogProps>) => {
    const { toast } = useToast();
    const [expendId, setExpendId] = useState<string | null>(null);
    const {data: basepackDetails, isLoading} = useQuery<IActiveDialogBasepack, Error>({
        queryKey: ["basepackDetails", bpId],
        queryFn: async (): Promise<IActiveDialogBasepack> => {
            const response = await apiFetch(`${API_BASE}/api/v1/paid-bible/basepacks/${bpId}/activation-criteria`);
            const json = await response?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks");
            }
            return json?.data ?? {}
        },
        placeholderData: keepPreviousData,
    })


    const approvalMessage = useMemo(()=> {
        const approvers = [...(basepackDetails?.approvals_required ?? [])];
        const count = approvers.length;
        const approvalFlow = approvers.join(" → ");

        if(count === 4){
            return `Criteria not fully met — all 4 approvals required (${approvalFlow})`;
        }
        
        if(count === 3 || count === 2){
            return `Partial criteria met — ${count} approvals required (${approvalFlow})`;
        }

        if(count === 1 && approvers[0]=== "NCSM"){
            return `All criteria met — NCSM approval only required`;
        }

        return `All criteria met`;

    }, [basepackDetails]);
    


    return (
        <Dialog open={!!bpId} onOpenChange={onOpenChange}>
            <DialogContent 
                className="fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-2xl max-h-[85vh] overflow-y-auto"
                data-testid="activation-check-dialog"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="text-lg font-semibold leading-none tracking-tight flex items-center gap-2">
                        {isLoading && (
                            <RefreshCcw className="h-5 w-5 text-muted-foreground animate-spin [animation-direction:reverse]"/>
                        )}
                        {!isLoading  && basepackDetails?.criteria_met && (
                            <ShieldCheck className="h-5 w-5 text-emerald-600"/>
                        )}
                        {!isLoading  && !basepackDetails?.criteria_met &&(
                            <ShieldAlert className="h-5 w-5 text-amber-600"/>
                        )}
                        Activation Criteria Check
                    </DialogTitle>
                    {isLoading? (
                        <Skeleton className="text-muted-foreground text-xs" variant="text" animation="wave"/>
                    ): (
                        <DialogDescription className="text-muted-foreground text-xs">
                            Basepack Status Change · {basepackDetails?.basepack_description ?? ""} · {basepackDetails?.basepack_code ?? ""}
                        </DialogDescription>
                    )}
                </DialogHeader>
                <div className="mt-2">
                    {isLoading?(
                        <Skeleton 
                            className="rounded-lg border-l-4 bg-slate-50 border border-slate-200 px-4 py-3.5 flex items-center gap-3.5"
                            variant="text" animation="wave"
                        />
                    ):(
                        <div 
                            className={clsx(
                                "rounded-lg border-l-4 bg-slate-50 border border-slate-200 px-4 py-3.5 flex items-center gap-3.5",
                                basepackDetails?.criteria_met ? "border-l-emerald-500" : "border-l-red-500"
                            )}
                        >
                            {basepackDetails?.criteria_met? (
                                <BadgeCheck className="h-6 w-6 text-emerald-600 flex-shrink-0"/>
                            ):(
                                <BadgeX className="h-6 w-6 text-red-500 flex-shrink-0"/>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-800 leading-snug">MSTN clearance criteria not met for all CBUs</p>
                                {basepackDetails?.criteria_met && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Initiated in{" "}
                                        <span className="font-medium text-slate-700">{basepackDetails?.mstn_moc_code ?? ""}</span>
                                    </p>
                                )}
                            </div>
                            {basepackDetails?.criteria_met && basepackDetails?.mstn_moc_code && (
                                <span className="flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 border border-slate-300 text-slate-600">
                                    {basepackDetails.mstn_moc_code}
                                </span>
                            )}
                        </div>
                    )}
                </div>
                {isLoading? (
                    <Skeleton 
                        className="rounded-lg p-3 flex items-center gap-2.5 bg-slate-50 border border-slate-200"
                        variant="text" animation="wave"
                    />
                ) : (
                    <div className="rounded-lg p-3 flex items-center gap-2.5 bg-slate-50 border border-slate-200">
                        {basepackDetails?.criteria_met ? (
                            <CircleCheck className="h-4 w-4 text-emerald-600 flex-shrink-0"/>
                        ) : (
                            <CircleAlert className="h-4 w-4 text-amber-500 flex-shrink-0" />
                        )}
                        <p className="text-sm font-medium text-slate-700">{approvalMessage}</p>
                    </div>
                )}
                {isLoading? (
                    <Skeleton 
                        className="rounded-lg p-3 flex items-center gap-2.5 bg-slate-50 border border-slate-200"
                        variant="text" animation="wave"
                    />
                ):(
                    <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Material-level Criteria</p>
                        <div className="rounded-md border overflow-hidden">
                            <div className="relative w-full overflow-auto">
                                <Table className="w-full caption-bottom text-sm">
                                    <TableHeader className="[&_tr]:border-b">
                                        <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                                            <TableHead className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2 w-6"/>
                                            <TableHead className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2">CBU Code</TableHead>
                                            <TableHead className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2">Description</TableHead>
                                            <TableHead className="h-12 px-4 align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2 text-center">NW Change Date</TableHead>
                                            <TableHead className="h-12 px-4 align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2 text-center">MSTN Cleared</TableHead>
                                            <TableHead className="h-12 px-4 align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs py-2 text-center">Last Updated</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody className="[&_tr:last-child]:border-0">
                                        {basepackDetails?.cbu_details?.length === 0 ? (
                                            <TableRow className="border-b data-[state=selected]:bg-muted text-xs cursor-pointer hover:bg-muted/30 transition-colors bg-muted/20">
                                                <TableCell colSpan={6} className="p-4 align-middle [&:has([role=checkbox])]:pr-0 py-2 pl-3">No CBU found</TableCell>
                                            </TableRow>
                                        ): basepackDetails?.cbu_details?.map((cbu)=>{
                                            const isexpand = expendId === cbu.cbu_code;
                                            return(
                                                <Fragment key={cbu.cbu_code}>
                                                    <TableRow key={cbu.cbu_code}  className="cursor-pointer hover:bg-muted/30">
                                                        <TableCell 
                                                            className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap" 
                                                            onClick={()=>setExpendId(expendId === cbu.cbu_code ? null : cbu.cbu_code)}
                                                        >
                                                            {isexpand ? <ChevronDown className="h-4 w-4 text-[#1f36c7]" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                                        </TableCell>
                                                        <TableCell className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap">
                                                            {cbu.cbu_code}
                                                        </TableCell>
                                                        <TableCell className="p-4 align-middle [&:has([role=checkbox])]:pr-0 py-2 max-w-40 truncate text-muted-foreground">
                                                            <TitleCell title={cbu.description} />
                                                        </TableCell>
                                                        <TableCell className="p-4 align-middle [&:has([role=checkbox])]:pr-0 py-2 text-center text-[12px] text-muted-foreground">
                                                            {cbu.network_change_date == null ? "_" : formatDate(cbu.network_change_date)}
                                                        </TableCell>
                                                        <TableCell className="p-4 align-middle [&:has([role=checkbox])]:pr-0 py-2 text-center">
                                                            {cbu.mstn_cleared == null ? "_":(
                                                                <span 
                                                                    className={clsx(
                                                                        "inline-flex items-center gap-1 font-semibold",
                                                                        cbu.mstn_cleared? "text-emerald-600" : "text-red-600"
                                                                    )}
                                                                >
                                                                    {cbu.mstn_cleared?(
                                                                        <CircleCheck className="h-3 w-3" />
                                                                    ): (
                                                                        <CircleX className="h-3 w-3" />
                                                                    )}
                                                                    {cbu.mstn_cleared ? "Yes":"No"}
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="p-4 align-middle [&:has([role=checkbox])]:pr-0 py-2 text-center text-[12px] text-muted-foreground">
                                                            {cbu.last_updated == null ? "_" : formatDate(cbu.last_updated)}
                                                        </TableCell>
                                                    </TableRow>
                                                    {isexpand && (
                                                        <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                                            <TableCell colSpan={6} className="align-middle [&:has([role=checkbox])]:pr-0 p-0 bg-slate-50/80 border-t border-dashed">
                                                                <div className="px-5 py-3">
                                                                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">DC-wise MSTN levels</p>
                                                                    {cbu?.depots?.length === 0 ? null : (
                                                                        <div className="max-h-[180px] overflow-y-auto pr-1">
                                                                            <div className="grid grid-cols-4 gap-1.5">
                                                                                {cbu.depots.map((depot)=>{
                                                                                    const percentage = depot?.mstn_percentage ?? 0;
                                                                                    return (
                                                                                        <div
                                                                                            key={`${cbu.cbu_code}-${depot.depot_code}`}
                                                                                            className={clsx(
                                                                                                "flex items-center justify-between rounded px-2.5 py-1.5 text-xs border",
                                                                                                percentage >= 80 
                                                                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                                                                                    : "bg-red-50 border-red-200 text-red-600"
                                                                                            )}
                                                                                        >
                                                                                            <span className="font-mono font-medium">{depot.depot_code}</span>
                                                                                            <span className="font-bold">{`${percentage}%`}</span>
                                                                                        </div>
                                                                                    )
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </Fragment>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                )}
                <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2">
                    <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border [border-color:var(--button-outline)] shadow-xs active:shadow-none min-h-9 px-4 py-2"
                        onClick={()=>onOpenChange()}
                    >Cancel</button>
                    <button 
                        type="button"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-primary-border min-h-9 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                    >
                        <Send className="h-4 w-4"/>
                        Raise Service Request
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default ActivationCheckDialog;