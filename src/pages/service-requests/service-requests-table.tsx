import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import { IServiceRequestTableProps, IServiceRequestData, TServiceRequestTypeName } from "@/../shared/types/service-requests";
import { Eye, ListChecks } from "lucide-react";
import { TitleCell } from "@/components/Tooltips";
import {StatusIcon} from "@/components/Badges";
import {typeBadgeClasses, statusBadgeClasses} from "@/constants/service-requests";
import {formatDateTime} from "@/utils/paidbible_utils";
import Pagination from "@/components/ui/pagination";
import clsx from "clsx";
import { useLocation } from "wouter";


const ServiceRequestsTableBody = ({
    serviceRequests, isLoading
}: {
    serviceRequests: IServiceRequestData[];
    isLoading: boolean
}) => {
    const [, navigate] = useLocation();

    if(isLoading){
        return(
            <TableBody>
                {Array.from({length: 5}).map((_, rowId) => (
                    <TableRow key={`lRow${rowId+1}`} className="border-b">
                        {Array.from({length: 8}).map((_, colId) => (
                            <TableCell key={`ltCell${colId+1}`} className="py-4">
                                <Skeleton className="h-4 w-full" />
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        )
    }

    if(serviceRequests.length === 0){
        return (
            <TableBody>
                <TableRow className="border-b transition-colors hover:bg-muted/50">
                    <TableCell colSpan={8} className="h-30 text-center align-middle">
                        <div className="flex flex-col items-center justify-center gap-3">
                            <ListChecks className="h-10 w-10 text-muted-foreground/40" />
                            <p className="text-sm font-medium text-muted-foreground">
                                No data found
                            </p>
                        </div>
                    </TableCell>
                </TableRow>
            </TableBody>
        );
    }
    
    return (
        <TableBody>
            {(serviceRequests ?? []).map((serviceRequest: IServiceRequestData)=>{
                const pct = serviceRequest.total_approvals > 0 ? Math.round((serviceRequest.approvals_received / serviceRequest.total_approvals) * 100) : 0;

                return (
                    <TableRow
                        key={serviceRequest.id}
                        className="group border-b last:border-b-0 hover:bg-muted/30 transition-colors"
                    >
                        <TableCell className="w-10 px-2 sm:px-4 py-3 align-middle">
                            <div className="w-7 h-7 rounded-md bg-[#1f36c7]/10 flex items-center justify-center">
                                <ListChecks className="h-3.5 w-3.5 text-[#1f36c7]" />
                            </div>
                        </TableCell>
                        <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                            {serviceRequest.sr_number === null ? (
                                <span className="text-sm text-muted-foreground">—</span>
                            ):(
                                <TitleCell title={serviceRequest.sr_number}/>
                            )}
                            {serviceRequest.sr_type_name === null ? (
                                <span className="text-sm text-muted-foreground">—</span>
                            ):(
                                <span className={clsx(
                                    "inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border leading-tight mt-0.5",
                                    typeBadgeClasses[serviceRequest.sr_type_name as TServiceRequestTypeName]
                                )}>{serviceRequest.sr_type_name}</span>
                            )}
                        </TableCell>
                        <TableCell className="px-2 sm:px-4 py-3 align-middle whitespace-nowrap">
                            {serviceRequest.sr_status === null ? (
                                <span className="text-sm text-muted-foreground">—</span>
                            ) : (
                                <span className={clsx(
                                    "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
                                    statusBadgeClasses[serviceRequest.sr_status]
                                )}>
                                    <StatusIcon status={serviceRequest.sr_status}/>
                                    {serviceRequest.sr_status}
                                </span>
                            )}
                        </TableCell>
                        <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                            <div className="min-w-0">
                                {serviceRequest.basepack_description === null ? (
                                    <span className="text-sm text-muted-foreground">—</span>
                                ):(
                                    <p className="text-sm font-medium leading-tight break-words">
                                        {serviceRequest.basepack_description}
                                    </p>
                                )}
                                <p className="text-xs text-muted-foreground break-words">
                                    {serviceRequest.cbu_code ? (
                                        <span className="font-mono">{serviceRequest.cbu_code}</span>
                                    ) : null}
                                    {serviceRequest.cbu_code ? " · " : ""}
                                    {serviceRequest.brand ?? ""}
                                    {serviceRequest.brand ? " · " : ""}
                                    {serviceRequest.small_c ?? ""}
                                </p>
                            </div>
                        </TableCell>
                        <TableCell className="hidden xl:table-cell px-2 sm:px-4 py-3 align-middle min-w-0">
                            {serviceRequest.raised_by === null ? (
                                <span className="text-sm text-muted-foreground">—</span>
                            ) : (
                                <TitleCell title={serviceRequest.raised_by}/>
                            )}
                            {serviceRequest.updated_at === null ? (
                                <span className="text-sm text-muted-foreground">—</span>
                            ) : (
                                <p className="text-[10px] text-muted-foreground">{formatDateTime(serviceRequest.updated_at)}</p>
                            )}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell px-2 sm:px-4 py-3 align-middle">
                            <span className="text-sm text-muted-foreground">—</span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-2 sm:px-4 py-3 align-middle">
                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden min-w-0">
                                    <div
                                        className="h-full bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] rounded-full transition-all"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                                <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                                    {serviceRequest.approvals_received}/{serviceRequest.total_approvals}
                                </span>
                            </div>
                        </TableCell>
                        <TableCell className="w-20 px-2 sm:px-4 py-3 align-middle">
                            <Button
                                variant="outline"
                                className="h-7 px-3 text-xs gap-1 shadow-xs whitespace-nowrap"
                                data-testid={`btn-view-sr-${serviceRequest.sr_number}`}
                                onClick={() => navigate(`/service-requests/${serviceRequest.sr_number}`)}
                            >
                                <Eye className="h-3 w-3" />
                                View
                            </Button>
                        </TableCell>
                    </TableRow>
                )
            })}
        </TableBody>
    )
}


const ServiceRequestsTable = ({serviceRequestsResponse, isLoading, page, setPage}: IServiceRequestTableProps) => {
    const serviceRequests = serviceRequestsResponse?.serviceRequests ?? [];
    const metaData = serviceRequestsResponse?.metaData ?? null;

    return (
        <Card>
            <CardContent className="p-0">
                <TooltipProvider delayDuration={120}>
                    <Table className="w-full table-auto">
                        <TableHeader className="bg-muted/40 border-b">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-10 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Request ID
                                </TableHead>
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Status
                                </TableHead>
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Basepack
                                </TableHead>
                                <TableHead className="hidden xl:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Raised by
                                </TableHead>
                                <TableHead className="hidden lg:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    MSTN
                                </TableHead>
                                <TableHead className="hidden md:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Progress
                                </TableHead>
                                <TableHead className="w-20 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                            </TableRow>
                        </TableHeader>
                        <ServiceRequestsTableBody 
                            isLoading={isLoading}
                            serviceRequests={serviceRequests}
                        />
                    </Table>
                </TooltipProvider>
                {(serviceRequests ?? []).length > 0 && (
                    <Pagination 
                        page={page} 
                        pageSize={metaData?.size ?? 0}
                        totalPages={metaData?.pages ?? 0}
                        totalRecords={metaData?.total ?? 0}
                        handlePageChange={(page)=>setPage(page)}
                    />
                )}
            </CardContent>
        </Card>
    )
}

export default ServiceRequestsTable;