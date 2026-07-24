import { Fragment, memo, useState, useEffect, forwardRef, useImperativeHandle , type MouseEvent } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import clsx from "clsx";
import { Skeleton } from "@mui/material";
import { IBasepackGridRow, IMetaData, type TBasepackRowId, IPageState, OverviewRefHandle } from "@/../shared/types/overview";
import {ClustersCell,ChannelsCell} from "@/components/Tooltips";
import {MstnBadge, BpStatusBadge} from "@/components/Badges";
import { Check, ChevronDown, ChevronRight, Clock, Eye, Pencil, X, CalendarCheck, BookOpen, History } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { apiFetch } from "@/services/api";
import Pagination from "@/components/ui/pagination";
import CbusTable from "./cbus-table";
import {pageState} from "@/constants/overview";
import { formatDateTime } from "@/utils/paidbible_utils";


/*=========================================================*
*                  Types and Interfaces                    *
*==========================================================*/

type TExpandedTab = "materials" | "history";

interface IStatus {
    status_id: number;
    status_name: string;
    status_description: string;
        
}


interface IBasepackTableProps {
    page: number;
    gridData: IBasepackGridRow[];
    metaData?: IMetaData;
    isLoading: boolean;
    handlePageChange: (page: number) => void;
    onBasepackStatusChange: (bpId: TBasepackRowId, status: string) => void
}

interface BasepackTableBodyProps {
    gridData: IBasepackGridRow[];
    isLoading: boolean;
    expandedId: string | null;
    editingId: string | null;
    cbuExpandedId: number | null;
    expandedTab: TExpandedTab;
    setCbuExpandedId: (id: number | null) => void;
    setEditingId: (id: string | null) => void;
    handleToggle: (id: string) => void;
    onChangeExpandedTab: (tab: TExpandedTab) => void;
    selectedStatus: string;
    setSelectedStatus: (value: string) => void;
    statusOptions: IStatus[];
    isStatusesLoading: boolean;
    handleBasepackStatusSave:(bpId: TBasepackRowId) => void;
    handleEditStatusClick: (bp: IBasepackGridRow, e: MouseEvent) => void
}

interface BasepackTableRowProps {
    bp: IBasepackGridRow;
    isExpanded: boolean;
    isEditing: boolean;
    cbuExpandedId: number | null;
    expandedTab: TExpandedTab;
    setCbuExpandedId: (id: number | null) => void;
    handleToggle: (id: string) => void;
    onChangeExpandedTab: (tab: TExpandedTab) => void;
    selectedStatus: string;
    setSelectedStatus: (value: string) => void;
    statusOptions: IStatus[];
    isStatusesLoading: boolean;
    cancelEdit: (e: MouseEvent) => void;
    saveEdit: (bpId: TBasepackRowId, e: MouseEvent) => void;
    onEditStatusClick: (bp: IBasepackGridRow, e: MouseEvent) => void;
}


/*==========================================================================*
*                          Table Body Row Component                         *
*===========================================================================*/

const BasepackTableRow = memo(({
    bp,
    isExpanded,
    isEditing,
    cbuExpandedId,
    expandedTab,
    setCbuExpandedId,
    handleToggle,
    onChangeExpandedTab,
    selectedStatus,
    setSelectedStatus,
    statusOptions,
    isStatusesLoading,
    cancelEdit,
    saveEdit,
    onEditStatusClick
}: BasepackTableRowProps)=>{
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
                    {(bp.cluster == null)? (
                        <span className="text-sm text-muted-foreground">—</span>
                    ):(
                        <ClustersCell clusters={bp.cluster} title="Location / Cluster"/>
                    )}
                </TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">
                    {(bp.cluster == null)?(
                        <span className="text-sm text-muted-foreground">—</span>
                    ):(
                        <ChannelsCell channels={bp.channel} />
                    )}
                </TableCell>
                <TableCell className="text-sm font-mono font-medium py-3">
                    {(bp.mstn == null)? (
                        <span className="text-sm text-muted-foreground">—</span>
                    ):(
                        <MstnBadge status={bp.mstn} />
                    )}
                    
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
                                onClick={e => saveEdit(bp.id, e)} 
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
                                    {bp.activation_date === null ?(
                                        <span className="text-sm text-muted-foreground">—</span>
                                    ):(
                                        <span data-testid={`dates-activation-${bp.id}`} className="font-semibold text-emerald-700">
                                            {formatDateTime(bp.activation_date)}
                                        </span>
                                    )}
                                    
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
                            {expandedTab === "materials" && (
                                <CbusTable 
                                    cbuData={bp.cbu_data} 
                                    cbuExpandedId={cbuExpandedId}
                                    setCbuExpandedId={setCbuExpandedId}
                                />
                            )}
                        </div>
                    </TableCell>
                </TableRow>
            )}
        </Fragment>
    )
})

/*==========================================================================*
*                             Table Body Component                          *
*===========================================================================*/

const BasepackTableBody = ({
    gridData,
    isLoading,
    expandedId,
    editingId,
    expandedTab,
    cbuExpandedId,
    setCbuExpandedId,
    setEditingId,
    handleToggle,
    onChangeExpandedTab,
    selectedStatus,
    setSelectedStatus,
    statusOptions,
    isStatusesLoading,
    handleBasepackStatusSave,
    handleEditStatusClick
}: BasepackTableBodyProps) => {

    const cancelEdit = (e: MouseEvent) => {
        e.stopPropagation();
        setEditingId(null);
    };

    const saveEdit = (bpId: TBasepackRowId, e: MouseEvent) => {
        e.stopPropagation();
        setEditingId(null);
        handleBasepackStatusSave(bpId)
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

    return gridData.length === 0? (
        <TableRow>
            <TableCell colSpan={9} className="text-center text-muted-foreground py-5">No basepacks found — try adjusting your filters</TableCell>
        </TableRow>
    ) : gridData.map((bp: IBasepackGridRow)=>{
            const isExpanded = expandedId === bp.id;
            const isEditing = editingId === bp.id;
            return (
                <BasepackTableRow 
                    key={bp.id}
                    bp={bp}
                    isExpanded={isExpanded} 
                    isEditing={isEditing}
                    cbuExpandedId={cbuExpandedId}
                    expandedTab={expandedTab}
                    setCbuExpandedId={setCbuExpandedId}
                    handleToggle={(id: string)=>handleToggle(id)}
                    onChangeExpandedTab={(tab: TExpandedTab)=>onChangeExpandedTab(tab)}
                    selectedStatus={selectedStatus}
                    setSelectedStatus={setSelectedStatus}
                    statusOptions={statusOptions}
                    isStatusesLoading={isStatusesLoading}
                    cancelEdit={cancelEdit}
                    saveEdit={saveEdit}
                    onEditStatusClick={(bp: IBasepackGridRow, e: MouseEvent)=>handleEditStatusClick(bp, e)}
                />
            )
    })
}

/*==========================================================================*
*                             Main Component                                *
*===========================================================================*/

const getOverviewState = () => {
    try {
        const stored = sessionStorage.getItem("overviewState");
        return stored ? {...pageState, ...JSON.parse(stored)} : pageState;
    } catch {
        return pageState;
    }
};

const BasepackTable = forwardRef<OverviewRefHandle, IBasepackTableProps>(({
    page,
    gridData, 
    metaData, 
    isLoading, 
    handlePageChange,
    onBasepackStatusChange
}, ref) => {
    const { toast } = useToast();
    const overviewState: IPageState = getOverviewState();

    const [expandedId, setExpandedId] = useState<string | null>(overviewState?.savedExpandedId ?? null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [cbuExpandedId, setCbuExpandedId] = useState<number | null>(overviewState?.savedCbuExpandedId ?? null);
    const [expandedTab, setExpandedTab] = useState<TExpandedTab>("materials");
    
    const [editingStatus, setEditingStatus] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>("");

    const toggleExpand = (id: string) => {
        if (expandedId !== id) setExpandedTab("materials");
        setExpandedId(p => p === id ? null : id);
        setCbuExpandedId(null);
    };

    const resetExpand = () => {
        setExpandedId(null);
        setExpandedTab("materials");
        setEditingId(null);
        setCbuExpandedId(null);
    }


    const handleEditStatusClick = (bp: IBasepackGridRow, e: MouseEvent) => {
        e.stopPropagation();
        setEditingId(bp.id);
        setEditingStatus(bp.basepack_status ?? "");
        setSelectedStatus(bp.basepack_status ?? "");
    };


    const handleBasepackStatusSave = (bpId: TBasepackRowId) => {
        onBasepackStatusChange(bpId, selectedStatus);
    }


    useImperativeHandle(ref, ()=> ({
        resetExpand
    }))
    

    useEffect(()=>{
        const overviewStateObj = {
            ...overviewState,
            savedExpandedId: expandedId,
        };
        sessionStorage.setItem("overviewState", JSON.stringify(overviewStateObj));
    },[expandedId])

    useEffect(() => {
        const overviewStateObj = {
            ...overviewState,
            savedCbuExpandedId: cbuExpandedId,
        };
        sessionStorage.setItem("overviewState", JSON.stringify(overviewStateObj));
    }, [cbuExpandedId]);


    const {
        data: statusOptions = [],
        isFetching: isStatusesLoading,
    } = useQuery<IStatus[], Error>({
        queryKey: ["basepack-statuses", editingStatus],
        enabled: editingStatus !== null,
        queryFn: async (): Promise<IStatus[]> => {
            try {
                let endpoint = `${API_BASE}/api/v1/paid-bible/statuses`;

                if (editingStatus) {
                    endpoint += `?current_status=${encodeURIComponent(editingStatus)}`;
                }

                const res = await apiFetch (endpoint);
                const json = await res?.json();

                if (!json.success) {
                    toast({
                        title: "Failed",
                        description: json.error || "Failed to fetch basepacks",
                        variant: "destructive",
                    });
                    throw new Error(json.error || "Failed to fetch basepacks");
                }
                return json?.data ?? [];
            } catch (error) {
                if (error instanceof Error) {
                    toast({
                        title: "Failed",
                        description: error.message || "Something went wrong while fetching basepacks",
                        variant: "destructive",
                    });
                    throw error;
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
    });


    return(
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
                                    gridData={gridData}
                                    isLoading={isLoading}
                                    expandedId={expandedId}
                                    editingId={editingId}
                                    expandedTab={expandedTab}
                                    cbuExpandedId={cbuExpandedId}
                                    setCbuExpandedId={setCbuExpandedId}
                                    setEditingId={(id: string | null)=>setEditingId(id)}
                                    handleToggle={(id: string)=>toggleExpand(id)}
                                    onChangeExpandedTab={(tab: TExpandedTab)=>setExpandedTab(tab)}
                                    selectedStatus={selectedStatus}
                                    setSelectedStatus={setSelectedStatus}
                                    statusOptions={statusOptions}
                                    isStatusesLoading={isStatusesLoading}
                                    handleBasepackStatusSave={(bpId: TBasepackRowId)=>handleBasepackStatusSave(bpId)}
                                    handleEditStatusClick={(bp: IBasepackGridRow, e: MouseEvent)=>handleEditStatusClick(bp, e)}
                                />
                            </TableBody>
                        </Table>
                    </div>
                </TooltipProvider>
                {gridData.length > 0 && (
                    <Pagination 
                        page={page} 
                        pageSize={metaData?.size ?? 0}
                        totalPages={metaData?.pages ?? 0}
                        totalRecords={metaData?.total ?? 0}
                        handlePageChange={(page)=>{
                            resetExpand();
                            handlePageChange(page);
                        }}
                    />
                )}
            </CardContent>
        </Card>
    )
})

export default BasepackTable;