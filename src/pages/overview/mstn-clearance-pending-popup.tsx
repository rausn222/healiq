import {useState, Fragment} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {IPopupProps, IMstnClearanceItem} from "@/../shared/types/overview";
import {MstnBadge, NwStatusBadge, MatStatusBadge} from "@/components/Badges";
import { TitleCell } from "@/components/Tooltips";
import {ChevronDown, ChevronRight, History} from "lucide-react";
import {formatDate} from "@/utils/paidbible_utils";
import Pagination from "../../components/ui/pagination";
import clsx from "clsx";

const MSTNClearancePendingPopup = ({open, onOpenChange, items, total, pageSize}: IPopupProps) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent 
                className="fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-5xl"
                data-testid="mstn-popup"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="text-lg font-semibold leading-none tracking-tight">MSTN Clearance Pending — MOC</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">New launch packs due for MSTN clearance check (Days 8–11 of current MOC) where clearance is not yet achieved</DialogDescription>
                </DialogHeader>
                <div className="overflow-auto max-h-[60vh]">
                    <div className="relative w-full overflow-auto">
                        <Table className="w-full caption-bottom text-sm">
                            <TableHeader className="[&_tr]:border-b">
                                <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                                    <TableHead className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 w-7" />
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">CBU Code</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Description</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Mat. Status</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">NW Status</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">MSTN %</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">NW Change Date</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">MSTN Clear</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(items as IMstnClearanceItem[] ?? []).map((item)=>{
                                    const isExpand = expandedId === item.cbu_code;
                                    return(
                                        <Fragment key={item.cbu_code}>
                                            <TableRow className="cursor-pointer hover:bg-muted/30">
                                                <TableCell
                                                    className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap"
                                                    onClick={()=>setExpandedId(expandedId===item.cbu_code? null : item.cbu_code)}
                                                >
                                                    {isExpand ? <ChevronDown className="h-4 w-4 text-[#1f36c7]"/> : <ChevronRight className="h-4 w-4 text-muted-foreground"/>}
                                                </TableCell>
                                                <TableCell className="text-xs font-mono font-semibold text-blue-600">{item.cbu_code}</TableCell>
                                                <TableCell className="text-xs max-w-48 truncate">
                                                    <TitleCell title={item.description}/>
                                                </TableCell>
                                                <TableCell className="py-3 px-4">
                                                    {item.mat_status == null ? (
                                                        <span className="text-sm text-muted-foreground">—</span>
                                                    ):(
                                                        <MatStatusBadge status={item.mat_status} />
                                                    )}
                                                </TableCell>
                                                <TableCell className="py-3 px-4">
                                                    {item.network_status == null ? (
                                                        <span className="text-sm text-muted-foreground">—</span>
                                                    ):(
                                                        <NwStatusBadge status={item.network_status} />
                                                    )}
                                                </TableCell>
                                                <TableCell className="py-3 px-4 whitespace-nowrap">
                                                    {item.mstn_percentage == null ? (
                                                        <span className="text-sm text-muted-foreground">—</span>
                                                    ):(
                                                        <span className={clsx("text-sm font-semibold", item.mstn_percentage >= 80 ? "text-emerald-600" : "text-red-500")}>
                                                            {item.mstn_percentage}%
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="py-3 px-4">
                                                    {item.network_change_date == null ? (
                                                        <span className="text-sm text-muted-foreground">—</span>
                                                    ):(
                                                        <span className="text-xs text-muted-foreground">{formatDate(item.network_change_date)}</span>
                                                        
                                                    )}
                                                </TableCell>
                                                <TableCell className="py-3 px-4">
                                                    {item.mstn_clear == null ? (
                                                        <span className="text-sm text-muted-foreground">—</span>
                                                    ):(
                                                        <MstnBadge status={item.mstn_clear} />
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                            {isExpand && (
                                                <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                                    <TableCell colSpan={8} className="p-4 align-middle [&:has([role=checkbox])]:pr-0 px-6 py-4">
                                                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                                                            {`DC-wise MSTN — ${item.cbu_code}`}
                                                        </p>
                                                        <div className="space-y-2">
                                                            {item?.depots?.length === 0 ? (
                                                                <div className="px-6 py-3.5">
                                                                    <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                                                                        <History className="h-8 w-8 text-muted-foreground/30" />
                                                                        <p className="text-sm text-muted-foreground font-medium">No Depots yet</p>
                                                                    </div>
                                                                </div>
                                                            ): item?.depots.map((depot)=>{
                                                                const percentage = depot?.mstn_percentage ?? 0;
                                                                return (
                                                                    <div className="flex items-center gap-3" key={depot.depot_code}>
                                                                        <span className="text-[11px] font-mono text-muted-foreground w-15 shrink-0 text-right">{depot?.depot_code ?? ""}</span>
                                                                        <div className="flex-1 h-1.5 bg-muted/40 rounded-full overflow-hidden">
                                                                            <div 
                                                                                className={clsx(
                                                                                    "h-full rounded-full transition-all",
                                                                                    percentage  < 50 && "bg-red-500",
                                                                                    percentage  >= 50 && percentage  <= 79 && "bg-amber-500",
                                                                                    percentage  >= 80 && "bg-emerald-500"
                                                                                )}
                                                                                style={{width: `${percentage}%`}}
                                                                            />
                                                                        </div>
                                                                        <span
                                                                            className={clsx(
                                                                                "text-[11px] font-semibold w-10 shrink-0",
                                                                                percentage  < 50 && "text-red-500",
                                                                                percentage  >= 50 && percentage  <= 79 && "text-amber-500",
                                                                                percentage  >= 80 && "text-emerald-500"
                                                                            )}
                                                                        >{`${percentage}%`}</span>
                                                                    </div>
                                                                )
                                                            })}
                                                        </div>
                                                        <div className="mt-4 flex items-center gap-5 border-t pt-3 text-[10px] text-muted-foreground">
                                                            <span className="flex items-center gap-1.5">
                                                                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                                                <span>≥ 80% cleared</span>
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
                                                                <span>50–79% partial</span>
                                                            </span>

                                                            <span className="flex items-center gap-1.5">
                                                                <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
                                                                <span>&lt; 50% critical</span>
                                                            </span>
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
                    {items?.length ? (
                        <Pagination 
                            page={page}
                            pageSize={pageSize}
                            totalPages={Math.ceil(total / pageSize)}
                            totalRecords={total}
                            handlePageChange={(page)=>setPage(page)}
                        />
                    ): null}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default MSTNClearancePendingPopup;