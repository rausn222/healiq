import {useState, Fragment, forwardRef, useImperativeHandle, memo} from "react";
import {useLocation} from "wouter";
import { Skeleton  } from "@mui/material";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import {ClustersCell, ChannelsCell, TitleCell} from "@/components/table-tooltip";
import {MstnBadge, NwStatusBadge, MatStatusBadge, BpStatusBadge} from "@/components/table-badges";
import Pagination from "@/components/ui/pagination";
import {ChevronDown, ChevronRight, CalendarCheck, BookOpen, History, Eye, Clock, Pencil, X, Check} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import clsx from "clsx";
import { useQuery } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";


const MaterialsTable = ({cbuData}:any, ref: any) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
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
                        const isExpanded = expandedId === cbu.id;
                        return(
                            <Fragment key={cbu.id}>
                                <TableRow key={cbu.id} data-testid={`mat-row-${cbu.id}-${idx}`} className="cursor-pointer hover:bg-muted/30">
                                    <TableCell 
                                        className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap" 
                                        onClick={()=>setExpandedId(p => p === cbu.id ? null : cbu.id)}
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


/* -------------------------------------------------------------------------- */
/*                            Basepack Table Body Row                         */
/* -------------------------------------------------------------------------- */

const BasepackTableRow = memo(({
    bp, 
    isExpanded, 
    isEditing, 
    expandedTab,
    handleToggle,
    onChangeExpandedTab,
    selectedStatus,
    setSelectedStatus,
    statusOptions,
    isStatusesLoading,
    onEditStatusClick,
    cancelEdit,
    saveEdit
})=>{
    const [, navigate] = useLocation();
    return(
        <Fragment key={bp.id}>
            <TableRow
                data-testid={`bp-row-${bp.id}`}
                className={clsx("cursor-pointer transition-colors", 
                    isExpanded? "bg-[#1f36c7]/5 border-l-2 border-l-[#1f36c7]": "hover:bg-muted/40"
                )}                            
            >
                <TableCell className="py-3 pl-4" onClick={e => { e.stopPropagation(); !isEditing && handleToggle(bp.id); }}>
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-[#1f36c7]" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                </TableCell>
                <TableCell className="py-3">
                    <div>
                        <p className="text-sm font-medium">{bp.basepack_description}</p>
                        <div className="flex items-center gap-1 text-[12px] text-muted-foreground flex-wrap">
                            <span>{bp.small_c}</span>
                            <span>.</span>
                            <span>{bp.brand}</span>
                        </div>
                    </div>
                </TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">{bp.basepack_code}</TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">
                    <ClustersCell clusters={bp.cluster} />
                </TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">
                    <ChannelsCell channels={bp.channel} />
                </TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">
                    <MstnBadge status={bp.mstn} />
                </TableCell>
                <TableCell className="py-3" onClick={e => e.stopPropagation()}>
                    {isEditing? (
                        <div className="flex items-center gap-1">
                            <Select 
                                value={selectedStatus}
                                onValueChange={setSelectedStatus}
                            >
                                <SelectTrigger className="h-7 text-xs w-44">
                                    {isStatusesLoading ? (
                                        <span className="truncate text-sm">Loading statuses...</span>
                                    ) : (
                                        <span className="truncate text-sm">
                                            {selectedStatus || "Select status"}
                                        </span>
                                    )}
                                </SelectTrigger>
                                <SelectContent>
                                    {isStatusesLoading ? (
                                        <SelectItem value="loading" disabled>
                                            Loading statuses...
                                        </SelectItem>
                                    ): statusOptions.length > 0 && (
                                        statusOptions.map((option)=>(
                                            <SelectItem key={option?.status_name ?? ""} value={option?.status_name ?? ""}>
                                                {option?.status_name ?? ""}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                            <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-6 w-6" 
                                onClick={e => saveEdit(bp, e)} 
                                data-testid={`button-save-status-${bp.id}`}
                            >
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                            </Button>
                            <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-6 w-6" 
                                data-testid={`button-cancel-status-${bp.id}`}
                                onClick={cancelEdit}
                            >
                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 group">
                            <BpStatusBadge status={bp.basepack_status} />
                            <span title="Status change request pending approval" data-testid={`badge-activation-in-progress-${bp.id}`}>
                                <Clock className="h-3.5 w-3.5 text-amber-500" />
                            </span>
                            <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" 
                                data-testid={`button-edit-status-${bp.id}`} 
                                title="Edit basepack status"
                                onClick={(e) => onEditStatusClick(bp, e)}
                            >
                                <Pencil className="h-3 w-3 text-muted-foreground" />
                            </Button>
                        </div>
                    )}
                </TableCell>
                <TableCell className="py-3">
                    <span className="text-xs font-medium text-muted-foreground">{bp.bg}</span>
                </TableCell>
                <TableCell className="py-3">
                    <span className="text-xs text-muted-foreground">{bp.cbus} CBU{bp.cbus === 1 ? "" : "s"}</span>
                </TableCell>
                <TableCell className="py-3">
                    <Button 
                        size="sm" variant="ghost" 
                        className="h-7 text-xs text-[#1f36c7] hover:text-[#1f36c7] hover:bg-[#1f36c7]/10 px-2" 
                        onClick={()=>navigate(`/basepack-details/${bp.id}`)}
                    >
                        <Eye className="h-3.5 w-3.5" />
                    </Button>
                </TableCell>
            </TableRow>
            {isExpanded && (
                <TableRow key={`${bp.id}-exp`} data-testid={`bp-expanded-${bp.id}`}>
                    <TableCell colSpan={10} className="p-0 bg-muted/20">
                        <div className="px-10 py-5 border-l-4 border-l-[#1f36c7]/40">
                            <div className="flex items-center gap-5 mb-4 px-3 py-2 rounded-md bg-muted/40 border border-border/50 w-fit text-xs">
                                <div className="flex items-center gap-1.5">
                                    <CalendarCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                    <span className="text-muted-foreground">Activation Date:</span>
                                    <span data-testid={`dates-activation-${bp.id}`} className="font-semibold text-emerald-700"></span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 mb-4">
                                <button
                                    onClick={(e) => {e.stopPropagation(); onChangeExpandedTab("materials")}}
                                    data-testid={`tab-materials-${bp.id}`}
                                    className={clsx("flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                                        expandedTab === "materials" 
                                            ? "bg-[#1f36c7]/10 text-[#1f36c7]"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                    )}
                                >
                                    <BookOpen className="h-3.5 w-3.5" /> Materials
                                </button>
                                <button
                                    onClick={(e) => {e.stopPropagation(); onChangeExpandedTab("history")}}
                                    data-testid={`tab-history-${bp.id}`}
                                    className={clsx("flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                                        expandedTab === "history"
                                            ? "bg-[#1f36c7]/10 text-[#1f36c7]"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                    )}
                                >
                                    <History className="h-3.5 w-3.5" /> History
                                </button>
                                <span className="ml-2 text-xs text-muted-foreground">— {bp.basepack_description}</span>
                            </div>
                            {expandedTab === "history" && (
                                <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                                    <History className="h-8 w-8 text-muted-foreground/30" />
                                    <p className="text-sm text-muted-foreground font-medium">No history yet</p>
                                    <p className="text-xs text-muted-foreground/70">Service requests raised for this basepack will appear here.</p>
                                </div>
                            )}
                            {expandedTab === "materials" && <MaterialsTable cbuData={bp.cbu_data} />}
                        </div>
                    </TableCell>
                </TableRow>
            )}
        </Fragment>
    )
})


/* -------------------------------------------------------------------------- */
/*                            Basepack Table Body                             */
/* -------------------------------------------------------------------------- */

const BasepackTableBody = ({ 
    basepackData, 
    isLoading, 
    expandedId, 
    editingId,
    expandedTab,
    setEditingId,
    handleToggle,
    onChangeExpandedTab,
    selectedStatus,
    setSelectedStatus,
    statusOptions,
    isStatusesLoading,
    handleEditStatusClick,
    handleBasepackStatusSave
}: any) => {

    const cancelEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingId(null);
    };

    const saveEdit = (bp: any, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingId(null);
        handleBasepackStatusSave(bp)
    }

    if (isLoading) {
        return (
            <TableRow className="border-b transition-colors hover:bg-muted/50">
                {Array.from({length: 9}).map((_, colId)=>colId).map((el)=>(
                    <TableCell key={`ltCell${el}`}>
                        <Skeleton variant="text" animation="wave"/>
                    </TableCell>
                ))}
            </TableRow>
        )
    }
    
    return basepackData.length === 0? (
        <TableRow>
            <TableCell colSpan={9} className="text-center text-muted-foreground py-5">No basepacks found — try adjusting your filters</TableCell>
        </TableRow>
    ) : basepackData.map((bp: any)=>{
        const isExpanded = expandedId === bp.id;
        const isEditing = editingId === bp.id;
        return (
            <BasepackTableRow 
                key={bp.id}
                bp={bp}
                isExpanded={isExpanded} 
                isEditing={isEditing} 
                expandedTab={expandedTab}
                handleToggle={(id)=>handleToggle(id)}
                onChangeExpandedTab={(tab)=>onChangeExpandedTab(tab)}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                statusOptions={statusOptions}
                isStatusesLoading={isStatusesLoading}
                cancelEdit={cancelEdit}
                saveEdit={saveEdit}
                onEditStatusClick={(bp, e)=>handleEditStatusClick(bp, e)}
            />
        )
    })
}


/* -------------------------------------------------------------------------- */
/*                               MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

const BasepackTable = forwardRef(({ 
    basepackData, 
    metaData, 
    isLoading, 
    handlePageChange,
    onBasepackStatusChange
}: any, ref: any) => {
    const [, navigate] = useLocation();
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [expandedTab, setExpandedTab] = useState<"materials" | "history">("materials");
    
    const [editingStatus, setEditingStatus] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>("");

    const toggleExpand = (id: string) => {
        if (expandedId !== id) setExpandedTab("materials");
        setExpandedId(p => p === id ? null : id);
    };

    const resetExpand = () => {
        setExpandedId(null);
        setExpandedTab("materials");
        setEditingId(null);
    }

    useImperativeHandle(ref, () => ({
        resetExpand: resetExpand
    }));


    const handleEditStatusClick = (bp: any, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingId(bp.id);
        setEditingStatus(bp.basepack_status ?? "");
        setSelectedStatus(bp.basepack_status ?? "");
    };

    const handleBasepackStatusSave = (bp) => {
        onBasepackStatusChange(bp, selectedStatus);
    }

    const {
        data: statusOptions = [],
        isFetching: isStatusesLoading,
    } = useQuery({
        queryKey: ["basepack-statuses", editingStatus],
        enabled: editingStatus !== null,
        queryFn: async () => {
            let endpoint = `${API_BASE}/api/v1/paid-bible/statuses`;
            if(editingStatus){
                endpoint += `?current_status=${encodeURIComponent(editingStatus)}`
            }

            const res = await fetch(endpoint, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("id_token")}`,
                },
            })

            if (res.status === 401) {
                localStorage.removeItem("id_token");
                navigate("/", { replace: true });
                throw new Error("Unauthorized");
            }

            
            if (!res.ok) {
                throw new Error(`Failed to fetch statuses: ${res.status}`);
            }

            const json = await res.json();
            return json?.data ?? [];
        }
    })

    

    return (
        <Card>
            <CardContent className="p-0">
                <TooltipProvider delayDuration={120}>
                    <div className="rounded-md overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/60">
                                    <TableHead className="w-8 sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]" />
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Basepack</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Code</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Location / Cluster</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Channels</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">MSTN</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Basepack Status</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">BG</TableHead>
                                    <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 w-20 shadow-[0_1px_0_0_hsl(var(--border))]">CBUs</TableHead>
                                    <TableHead className="w-8 sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <BasepackTableBody 
                                    basepackData={basepackData} 
                                    isLoading={isLoading}
                                    expandedId={expandedId}
                                    editingId={editingId}
                                    expandedTab={expandedTab} 
                                    setEditingId={(id: any)=>setEditingId(id)}
                                    handleToggle={(id: any)=>toggleExpand(id)}
                                    onChangeExpandedTab={(tab)=>setExpandedTab(tab)}
                                    selectedStatus={selectedStatus}
                                    setSelectedStatus={setSelectedStatus}
                                    statusOptions={statusOptions}
                                    isStatusesLoading={isStatusesLoading}
                                    handleBasepackStatusSave={(bp)=>handleBasepackStatusSave(bp)}
                                    handleEditStatusClick={(bp, e)=>handleEditStatusClick(bp, e)}
                                />
                            </TableBody>
                        </Table>
                    </div>
                </TooltipProvider>
                {basepackData.length > 0 && (
                    <Pagination 
                        page={metaData?.page ?? 0} 
                        pageSize={metaData?.size ?? 0}
                        totalPages={metaData?.pages ?? 0}
                        totalRecords={metaData?.total ?? 0}
                        handlePageChange={(page)=>handlePageChange(page)}
                    />
                )}
            </CardContent>
        </Card>
    )
})

export default BasepackTable;