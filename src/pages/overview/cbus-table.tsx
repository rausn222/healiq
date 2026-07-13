import { Fragment } from "react";
import {useLocation} from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TitleCell } from "@/components/Tooltips";
import {MstnBadge, NwStatusBadge, MatStatusBadge} from "@/components/Badges";
import {ChevronDown, ChevronRight, Eye} from "lucide-react";
import {formatDate} from "@/utils/paidbible_utils";
import { ICBUData } from "@/../shared/types/overview";
import MSTNDepots from "./mstn-depots";
import clsx from "clsx";



function getMstnColorClass(pct: number): string {
    return pct >= 80 ? "text-emerald-600" : "text-red-500";
}

function getPriceActiveColorClass(active: boolean): string {
    return active ? "text-emerald-600" : "text-red-500";
}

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
                            <TableCell colSpan={11} className="text-center text-muted-foreground py-5">No CBU found</TableCell>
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
                                        {cbu.network_status == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ):(
                                            <NwStatusBadge status={cbu.network_status} />
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4">
                                        {cbu.mat_status == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <MatStatusBadge status={cbu.mat_status} />
                                        )}
                                    </TableCell>
                                    <TableCell className="text-sm py-3 px-4 text-muted-foreground whitespace-nowrap">
                                        {cbu.type_of_network ?? <span className="text-sm text-muted-foreground">—</span>}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                        {cbu.mstn_percentage == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ):(
                                            <span className={clsx("text-sm font-semibold", getMstnColorClass(cbu.mstn_percentage))}>
                                                {cbu.mstn_percentage}%
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                        {cbu.network_change_date == null ? (
                                            <span className="text-sm text-muted-foreground">—</span>
                                        ) : (
                                            <span className="text-sm text-muted-foreground font-medium">{formatDate(cbu.network_change_date)}</span>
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
                                            <span className={clsx("text-sm font-semibold", getPriceActiveColorClass(cbu.price_active === true))}>
                                                {cbu.price_active === true ? "Yes" : "No"}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell 
                                        className={clsx("text-sm font-medium py-3 px-4 whitespace-nowrap",
                                            (cbu.price_end === "-" || cbu.price_end != null) ? "text-muted-foreground" : "text-slate-700"
                                        )}
                                    >
                                        {cbu.price_end === "-" || cbu.price_end != null ? <span>{formatDate(cbu.price_end)}</span> : <span className="text-sm text-muted-foreground">—</span>}                                                                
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
                                            <MSTNDepots cbuCode={cbu.cbu_code}/>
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