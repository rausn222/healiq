import { Fragment } from "react";
import {useLocation} from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TitleCell } from "@/components/table-tooltip";
import {MstnBadge, NwStatusBadge, MatStatusBadge} from "@/components/Badges";
import {ChevronDown, ChevronRight, Eye} from "lucide-react";
import { ICBUData } from "@/../shared/types/overview";
import clsx from "clsx";



interface ICbusTable {
    cbuData: ICBUData[];
    cbuExpandedId: number | null;
    setCbuExpandedId: (id: number | null) => void
}


const CbusTable = ({ 
    cbuData, 
    cbuExpandedId,
    setCbuExpandedId
}: ICbusTable) => {
    const [, navigate] = useLocation();


    return (
        <div className="rounded-lg border overflow-hidden bg-white shadow-sm">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/50">
                        <TableHead className="w-8 sticky top-0 z-20 text-xs font-semibold py-3" />
                        <TableHead className="text-xs font-semibold py-3 px-4">CBU Code</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4">Description</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[160px]">NW Status</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[100px]">Mat. Status</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4">Type of Network</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">MSTN %</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">NW Change Date</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">MSTN Clear</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 whitespace-nowrap">Predecessor CBU DOH</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">Price Active</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4">Price End</TableHead>
                        <TableHead className="text-xs font-semibold py-3 px-4 w-16"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {cbuData.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={11} className="text-center text-muted-foreground py-5">No basepacks found — try adjusting your filters</TableCell>
                        </TableRow>
                    ): cbuData.map((cbu: any, idx: number)=>{
                        const isExpanded = cbuExpandedId === cbu.id;
                        return(
                            <Fragment key={cbu.id}>
                                <TableRow key={cbu.id} data-testid={`mat-row-${cbu.id}-${idx}`} className="cursor-pointer hover:bg-muted/30">
                                    <TableCell 
                                        className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap" 
                                        onClick={()=>setCbuExpandedId(cbuExpandedId === cbu.id ? null : cbu.id)}
                                    >
                                        {isExpanded ? <ChevronDown className="h-4 w-4 text-[#1f36c7]" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                    </TableCell>
                                    <TableCell className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap">{cbu.cbu_code}</TableCell>
                                    <TableCell className="py-3 px-4">
                                        <TitleCell title={cbu.description} />
                                    </TableCell>
                                    <TableCell className="py-3 px-4">
                                        <NwStatusBadge status={cbu.network_status} />
                                    </TableCell>
                                    <TableCell className="py-3 px-4">
                                        {cbu.mat_status == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <MatStatusBadge status={cbu.mat_status} />
                                        )}
                                    </TableCell>
                                    <TableCell className="text-sm py-3 px-4 text-muted-foreground whitespace-nowrap">
                                        {cbu.type_of_network}</TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                        {cbu.mstn_percentage == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ):(
                                            <span className={clsx("text-sm font-semibold", cbu.mstn_percentage >= 80 ? "text-emerald-600" : "text-red-500")}>
                                                {cbu.mstn_percentage}%
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                        {cbu.network_change_date == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <span className="text-sm text-muted-foreground">{cbu.network_change_date}</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                        {cbu.mstn_clear == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <MstnBadge status={cbu.mstn_clear} />
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap text-center">
                                        {cbu.predecessor_cbu_doh == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <span className="inline-flex items-center justify-center gap-1.5">
                                                <span className="text-sm text-muted-foreground">{cbu.predecessor_cbu_doh}</span>
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4">
                                        {cbu.price_active == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <span className={clsx("text-sm font-semibold", cbu.price_active === "Yes" ? "text-emerald-600" : "text-red-500")}>
                                                {cbu.price_active}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell 
                                        className={clsx("text-sm font-medium py-3 px-4 whitespace-nowrap",
                                            cbu.price_end === "-" || cbu.price_end != null ? "text-muted-foreground" : "text-slate-700"
                                        )}
                                    >
                                        {cbu.price_end === "-" || cbu.price_end != null ? <span>{cbu.price_end}</span> : <span className="text-sm text-muted-foreground">—</span>}                                                                
                                    </TableCell>
                                    <TableCell className="py-3 px-4">
                                        <Button 
                                            size="sm" variant="ghost" 
                                            className="h-7 text-xs text-[#1f36c7] hover:text-[#1f36c7] hover:bg-[#1f36c7]/10 px-2" 
                                            data-testid={`btn-view-cbu-${cbu.id}`}
                                            onClick={()=>navigate(`/view/${cbu.id}`)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                                {isExpanded && (
                                    <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <TableCell colSpan={13} className="align-middle [&:has([role=checkbox])]:pr-0 p-0 bg-slate-50/80 border-t border-dashed">

                                            <div className="px-6 py-3.5">
                                                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2.5">DC-wise MSTN levels</p>
                                                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">

                                                    <div className="flex flex-col gap-1 rounded-md px-2.5 py-2 border bg-red-50 border-red-200">
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="font-mono text-xs font-medium text-slate-700 truncate">KOPH</span>
                                                            <span className="text-xs font-bold flex-shrink-0 text-red-600">69%</span>
                                                        </div>
                                                        <div className="h-1 rounded-full bg-white/60 overflow-hidden">
                                                            <div className="h-full rounded-full bg-red-400 w-[69%]" />
                                                        </div>
                                                    </div>


                                                    <div className="flex flex-col gap-1 rounded-md px-2.5 py-2 border bg-emerald-50 border-emerald-200">
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="font-mono text-xs font-medium text-slate-700 truncate">DLGH</span>
                                                            <span className="text-xs font-bold flex-shrink-0 text-emerald-700">85%</span>
                                                        </div>
                                                        <div className="h-1 rounded-full bg-white/60 overflow-hidden">
                                                            <div className="h-full rounded-full bg-emerald-500 w-[85%]" />
                                                        </div>
                                                    </div>

                                                </div>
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
    )

}

export default CbusTable;