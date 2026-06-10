import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Skeleton  } from "@mui/material";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {ShieldCheck, RefreshCcw, Send, BadgeX, BadgeCheck} from "lucide-react";
import {IActiveDialogBasepack, TBasepackRowId} from "@/../shared/types/overview";
import clsx from "clsx";

interface ActivationCheckDialogProps{
    bpId: TBasepackRowId | null;
    onOpenChange: () => void;
}


const ActivationCheckDialog = ({bpId, onOpenChange}: Readonly<ActivationCheckDialogProps>) => {

    const { toast } = useToast();
    const [, navigate] = useLocation();

    const {data: basepackDetails, isLoading} = useQuery<IActiveDialogBasepack, Error>({
        queryKey: ["basepackDetails", bpId],
        queryFn: async (): Promise<IActiveDialogBasepack> => {
            try{
                const response = await fetch(
                    `${API_BASE}/api/v1/paid-bible/basepacks/${bpId}/activation-criteria`,{
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("id_token")}`,
                        },
                    }
                )
                if (response.status === 401) {
                    localStorage.removeItem("id_token");
                    toast({
                        title: "Fetch failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    })
                    navigate("/", { replace: true });
                    throw new Error("Unauthorized");
                }

                if (!response.ok) {
                    throw new Error(`Failed to fetch basepacks`);
                }

                const json = await response.json();
                return json?.data ?? {}
            }catch(err){
                if (err instanceof Error) {
                    toast({
                        title: "Failed",
                        description: err.message || "Something went wrong while fetching basepacks",
                        variant: "destructive",
                    });
                    throw err;
                }

                const unexpectedError = new Error("Unexpected error occurred while fetching basepacks");
                toast({
                    title: "Failed",
                    description: unexpectedError.message,
                    variant: "destructive",
                });
                throw unexpectedError;
            }

        },
        placeholderData: keepPreviousData,
    })

    console.log(basepackDetails)

    return (
        <Dialog open={!!bpId} onOpenChange={onOpenChange}>
            <DialogContent 
                className="fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-2xl max-h-[85vh] overflow-y-auto"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="text-lg font-semibold leading-none tracking-tight flex items-center gap-2">
                        {isLoading? (
                            <RefreshCcw className="h-5 w-5 text-muted-foreground animate-spin [animation-direction:reverse]"/>
                        ): (
                            <ShieldCheck className="h-5 w-5 text-emerald-600"/>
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
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Initiated in{" "}
                                    <span className="font-medium text-slate-700">{basepackDetails?.mstn_moc_code ?? ""}</span>
                                </p>
                            </div>
                            {basepackDetails?.mstn_moc_code && (
                                <span className="flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 border border-slate-300 text-slate-600">
                                    {basepackDetails.mstn_moc_code}
                                </span>
                            )}
                        </div>
                    )}
                </div>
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