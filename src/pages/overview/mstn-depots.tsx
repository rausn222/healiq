import {type TCbuCode, IMstnDepots, IDepot} from "@/../shared/types/overview";
import { Skeleton  } from "@mui/material";
import { useToast } from "@/hooks/use-toast";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { History } from "lucide-react";
import clsx from "clsx";


const MSTNDepots = ({cbuCode}: {cbuCode: TCbuCode}) => {

    const { toast } = useToast();
    const [, navigate] = useLocation();

    const {data, isLoading} = useQuery<IMstnDepots, Error>({
        queryKey: ["mstnDepots", cbuCode],
        queryFn: async (): Promise<IMstnDepots> => {
            try{
                const endPoint = `/api/v1/paid-bible/cbu/${cbuCode}/mstn-depots`;
                const res = await fetch(
                    `${API_BASE}${endPoint}`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("id_token")}`,
                        },
                    }
                );

                if (res.status === 401) {
                    localStorage.removeItem("id_token");
                    toast({
                        title: "Fetch failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    })
                    navigate("/", { replace: true });
                    throw new Error("Unauthorized");
                }

                if (!res.ok) {
                    throw new Error(`Failed to fetch basepacks`);
                }

                const json = await res.json();
                return json?.data ?? {};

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
        enabled: !!cbuCode,
        refetchOnMount: "always",
        staleTime: 0,
        placeholderData: keepPreviousData,
    })

    if(isLoading){
        return (
            <div className="px-6 py-3.5">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2.5">DC-wise MSTN levels</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                    <Skeleton className="flex flex-col gap-1 rounded-md px-2.5 py-2 border" variant="text" animation="wave"/>
                    <Skeleton className="flex flex-col gap-1 rounded-md px-2.5 py-2 border" variant="text" animation="wave"/>
                    <Skeleton className="flex flex-col gap-1 rounded-md px-2.5 py-2 border" variant="text" animation="wave"/>
                </div>
            </div>
        )
    }

    if(data?.depots?.length === 0){
        return (
            <div className="px-6 py-3.5">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2.5">DC-wise MSTN levels</p>
                <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                    <History className="h-8 w-8 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground font-medium">No Depots yet</p>
                </div>
            </div>
        )
    }

    return (
        <div className="px-6 py-3.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2.5">DC-wise MSTN levels</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {data?.depots?.map((depot: IDepot) => {
                    const percentage = depot.mstn_percentage ?? 0;
                    return(
                        <div 
                            key={`${cbuCode}-${depot.depot_code}`}
                            className={clsx(
                                "flex flex-col gap-1 rounded-md px-2.5 py-2",
                                percentage >= 83 ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
                            )}
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className="font-mono text-xs font-medium text-slate-700 truncate">{depot.depot_code}</span>
                                <span
                                    className={clsx(
                                        "text-xs font-bold flex-shrink-0",
                                        percentage >= 83 ? "text-emerald-700" : "text-red-600"
                                    )}
                                >
                                    {`${percentage}%`}
                                </span>
                            </div>
                            <div className="h-1 rounded-full bg-white/60 overflow-hidden">
                                <div 
                                    className={clsx(
                                        "h-full rounded-full",
                                        percentage >= 83 ? `bg-emerald-500` : `bg-red-400`
                                    )}
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default MSTNDepots;