import { useState, useMemo, useEffect, useRef, ComponentType } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useDebounce from "@/controllers/useDebounce";
import useOverview from "@/controllers/useOverview";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {type MultiSelectOption, MultiSelect} from "@/components/ui/multi-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"

import {multiSelectptionsMapper} from "@/utils/multiSelect_utils";
import PaidBibleContextHeader from "@/components/PaidBibleContextHeader";
import {kpiCards, shadcnCards, overviewFilters, pageState} from "@/constants/overview";
import BasepackTable from "./basepack-table";
import PriceInactivePopup from "./price-inactive-popup";
import SlobRiskPopup from "./slob-risk-popup";
import MSTNClearancePendingPopup from "./mstn-clearance-pending-popup";
import {  
    type TMultiSelectFilterKey, type TInputFilterKey, type TSelectFilterKey,
    IFiltersFieldProps, IBasepackGridRow, IFilterConfig,
    type TBasepackRowId, IFiltersState, type TShadcnCardKey,
    IPopupProps, IPageState, OverviewRefHandle
} from "@/../shared/types/overview";

import {
    X, FileText, Zap, Activity, Search, Filter,
    Download
} from "lucide-react";
import BasepackDataExporter from "./basepack-data-exporter";
import ActivationCheckDialog from "./activation-check-dialog";
import clsx from "clsx";



const popupMap: Record<TShadcnCardKey, ComponentType<IPopupProps>> = {
    priceInactive: PriceInactivePopup,
    slobRisk: SlobRiskPopup,
    mstnClearancePending: MSTNClearancePendingPopup
} as const;



const getOverviewState = () => {
    try {
        const stored = sessionStorage.getItem("overviewState");
        return stored ? {...pageState, ...JSON.parse(stored)} : pageState;
    } catch {
        return pageState;
    }
};



/*========================================*
 *              Filter Fields             *
 *========================================*/

const FiltersField = ({ 
    config, 
    filters,
    setFilterHandler, 
    filterOptions
}: IFiltersFieldProps) => {

    const onChangeHandler = (key: TInputFilterKey | TMultiSelectFilterKey | TSelectFilterKey, value: string | string[]) => {
        setFilterHandler(key, value);
    };

    return (config || []).map((filter: IFilterConfig) => {

        const options = filterOptions[filter.key] ?? [];

        if (filter.type === "input") {
            return (
                <div key={filter.key} className="space-y-1">
                    <label htmlFor={filter.key} className="text-xs text-muted-foreground font-medium">{filter.label}</label>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input
                            id={filter.key}
                            className={`pl-8 h-9 ${filter.width}`}
                            placeholder={filter.placeholder}
                            name={filter.key}
                            value={filters[filter.key]}
                            onChange={(e) => onChangeHandler(filter.key, e.target.value)}
                        />
                        {filters[filter.key] && (
                            <button
                                className="absolute right-3 top-1/2 -translate-y-1/2"
                                onClick={() => onChangeHandler(filter.key, "")}
                                aria-label="Clear search"
                            >
                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                        )}
                    </div>
                </div>
            );
        }
        if(filter.type === "select"){
            return (
                <div key={filter.key} className="space-y-1">
                    <label htmlFor={filter.key} className="text-xs text-muted-foreground font-medium">{filter.label}</label>
                    <Select 
                        value={filters[filter.key]}
                        onValueChange={(value)=>onChangeHandler(filter.key, value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder={filter.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {(filterOptions[filter.key] ?? []).map((item)=>(
                                <SelectItem key={item.label} value={item.value}>{item.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )
        }
        if (filter.type === "multiselect") {
            return (
                <MultiSelect
                    key={filter.key}
                    name={filter.key}
                    label={filter.label}
                    options={options.length ? [{ label: `${filter.placeholder}`, value: "all" }, ...options] : []}
                    value={filters[filter.key]}
                    onValueChange={(value) => onChangeHandler(filter.key, value)}
                    placeholder={filter.placeholder}
                    width={filter.width}
                    isSearchable={true}
                    maxDisplayCount={1}
                />
            );
        }
        return null;
    });
}

const Overview = () => {
    const queryClient = useQueryClient();
    const overViewRef = useRef<OverviewRefHandle | null>(null)
    const overviewState: IPageState = getOverviewState();
    const pageSize = 20;
    const [isOpenExporter, setIsOpenExporter] = useState(false);
    const [activationTarget, setActivationTarget] = useState<TBasepackRowId | null>(null);
    const [shadcnCardPopupOpen, setShadcnCardPopupOpen] = useState(false);
    const [selectedShadcnCardKey, setSelectedShadcnCardKey] = useState<TShadcnCardKey | null>(null);

    const [page, setPage] = useState(overviewState?.savedPage ?? 1);
    const [showFilters, setShowFilters] = useState(overviewState?.savedShowFilters ?? false);
    const [searchBP, setSearchBP] = useState("");
    const [filters, setFilters] = useState<IFiltersState>(overviewState?.savedFilters ?? {
        statuses: [], channels: [],
        material: "", clusters: [],
        mstn: "", business_groups: [],
        format:[], small_c: [],
        sales_categories: [],
        customer_chain: []
    });

    const basepackSearch = useDebounce(searchBP, 500);
    const materialSearch = useDebounce(filters.material, 500);

    const params = useMemo(() => ({
        page_size: pageSize, page,
        basepack_status: filters.statuses?.length? filters.statuses : "",
        cluster_name: filters.clusters?.length? filters.clusters : "",
        channel_codes: filters.channels?.length? filters.channels : "",
        business_group: filters.business_groups?.length? filters.business_groups : "",
        format: filters.format?.length? filters.format : "",
        small_c: filters.small_c?.length? filters.small_c : "",
        sales_category: filters.sales_categories?.length? filters.sales_categories : "",
        customer: filters.customer_chain?.length? filters.customer_chain : "",
        mstn: filters?.mstn ?? "",
        cbu_code: materialSearch,
        search: basepackSearch
    }),[filters, basepackSearch, materialSearch, page]);


    const {
        combineFilters,
        basepackStatus, basepacks, meta, isLoading,
        triggerImprovements, allBasepack,
    } = useOverview({params});


    const filterOptions = useMemo<Partial<Record<keyof IFiltersState, MultiSelectOption[]>>>(()=>({
        statuses: multiSelectptionsMapper(combineFilters?.statuses ?? [], "status_name", "status_name"),
        channels: multiSelectptionsMapper(combineFilters?.channels ?? [], "channel_code", "channel_code"),
        clusters: multiSelectptionsMapper(combineFilters?.clusters ?? [], "cluster_name", "cluster_name"),
        business_groups: multiSelectptionsMapper(combineFilters?.business_groups ?? [], "name", "short_description"),
        sales_categories: multiSelectptionsMapper(combineFilters?.sales_categories ?? [], "sales_category", "sales_category"),
        format: multiSelectptionsMapper(combineFilters?.format ?? [], "format_name", "format_name"),
        small_c: multiSelectptionsMapper(combineFilters?.small_c ?? [], "small_c", "small_c"),
        customer_chain: multiSelectptionsMapper(combineFilters?.customer_chain ?? [], "customer_chain_code", "customer_chain_code"),
        mstn: [
            {label: "Cleared (CBU)", value: "Yes"},
            {label: "Not Cleared (CBU)", value: "No"}
        ]
    }),[combineFilters]);

    const activeFilterCount = useMemo(() => {
        return (Object.keys(filters) as (keyof IFiltersState)[]).filter((key) => {
            const value = filters[key];
            if (key === "material" || key === "mstn") {
                return value !== "";
            }

            return Array.isArray(value) && value.length > 0;
        }).length;
    }, [filters]);


    const basepackGridData = useMemo<IBasepackGridRow[]>(() => {
        return (basepacks ?? [])?.map((basepack: any) => ({
            ...basepack, id: basepack.basepack_code,
            small_c: basepack.cbus ? basepack.cbu_data[0]?.small_c ?? null : null,
            brand: basepack.cbus ? basepack.cbu_data[0]?.brand ?? null : null,
        }))
    }, [basepacks])

    const allBasepackData  = useMemo<IBasepackGridRow[]>(() => {
        return (allBasepack ?? [])?.map((basepack: any) => ({
            ...basepack, id: basepack.basepack_code,
            small_c: basepack.cbus ? basepack.cbu_data[0]?.small_c ?? null : null,
            brand: basepack.cbus ? basepack.cbu_data[0]?.brand ?? null : null,
        }))
    }, [allBasepack])

    
    const resetFilters = () => {
        setFilters({
            statuses: [], channels: [],
            material: "", clusters: [],
            mstn: "", business_groups: [],
            format:[], small_c: [],
            sales_categories: [],
            customer_chain: []
        });
        setPage(1);
    };


    useEffect(()=>{
        const overviewStateObj: IPageState = {
            ...overviewState,
            savedPage: JSON.stringify(filters) === JSON.stringify(overviewState.savedFilters)? page : 1,
            savedFilters: {
                ...overviewState.savedFilters,
                ...filters
            },
            savedShowFilters: showFilters,
            savedExpandedId: JSON.stringify(page) === JSON.stringify(overviewState.savedPage) && JSON.stringify(filters) === JSON.stringify(overviewState.savedFilters)
                                ? overviewState.savedExpandedId : null,
            savedCbuExpandedId: JSON.stringify(page) === JSON.stringify(overviewState.savedPage) && JSON.stringify(filters) === JSON.stringify(overviewState.savedFilters)
                                ? overviewState.savedCbuExpandedId : null,
        };
        sessionStorage.setItem("overviewState", JSON.stringify(overviewStateObj));
    }, [filters, page, showFilters])



    const onBasepackStatusChange = (bpId: TBasepackRowId, status: string) => {
        if(status === "Active"){
            setActivationTarget(bpId);
        }
        queryClient.setQueryData(["basepacks", params], (oldData: any) => {
            if (!oldData) return oldData;
            return {
                ...oldData,
                basepacks: oldData?.basepacks?.map((item: any)=>{
                    if(item.basepack_code === bpId){
                        return {...item, basepack_status: status}
                    }else{
                        return item
                    }
                })
            };
        });
    }

    const shadcnCardOpenChangeHandler = (open: boolean, key:TShadcnCardKey | null) => {
        setShadcnCardPopupOpen(open);
        setSelectedShadcnCardKey(key);
    }

    const ActiveShadcnCardPopup = selectedShadcnCardKey ? popupMap[selectedShadcnCardKey] : null;


    return (
        <div className="w-full">
            <main className="flex-1 overflow-y-auto">
                <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                    <PaidBibleContextHeader 
                        mocInfo={basepackStatus?.currentMoc ?? ""}
                    />
                    <div className="space-y-5">
                        <div className="grid grid-cols-3 gap-3">
                            {kpiCards.map((kpiCard, idx)=>(
                                <div 
                                    key={`kpiCard${kpiCard.title}-${idx}`}
                                    data-testid="stat-total-active" 
                                    className={`relative rounded-xl p-5 overflow-hidden text-white flex flex-col justify-between min-h-[100px] ${kpiCard.backgroundClass}`}
                                >
                                    <p className="text-xs font-medium text-white/80">{kpiCard.title}</p>
                                    <p className="text-3xl font-bold mt-1">{basepackStatus?.[kpiCard.key] ?? 0}</p>
                                    <FileText className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 text-white/20" />
                                </div>
                            ))}
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                                <Zap className="h-4 w-4 text-amber-500" /> Triggers for Improvement
                            </h3>
                            <div className="grid grid-cols-3 gap-3">
                                {shadcnCards.map((shadcnCard, idx)=>(
                                    <Card
                                        key={`shadcn-card-${shadcnCard.title}-${idx}`}
                                        className={clsx(
                                            `shadcn-card rounded-xl border bg-card border-card-border text-card-foreground shadow-sm border-l-4 transition-colors ${shadcnCard.border}`,
                                            triggerImprovements?.[shadcnCard.key]?.total ? "cursor-pointer hover:bg-muted/40" : "opacity-60"
                                        )}
                                        onClick={()=> (triggerImprovements?.[shadcnCard.key]?.total ?? 0) > 0 && shadcnCardOpenChangeHandler(true, shadcnCard.key)}
                                    >
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between mb-1">
                                                <p className="text-sm font-semibold">{shadcnCard.title}</p>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${shadcnCard.badge}`}>
                                                    {triggerImprovements?.[shadcnCard.key]?.total ?? 0} item{(triggerImprovements?.[shadcnCard.key]?.total ?? 0 ) > 1 && "s"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mb-2">{shadcnCard.rule}</p>
                                            <p className="text-xs text-muted-foreground">Action: <span className="font-medium text-foreground">{shadcnCard.stakeholder}</span></p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                            {/* dialog-box */} 
                            {selectedShadcnCardKey && ActiveShadcnCardPopup && (
                                <ActiveShadcnCardPopup 
                                    open={shadcnCardPopupOpen}
                                    onOpenChange={(open)=>shadcnCardOpenChangeHandler(open, null)}
                                    items={triggerImprovements?.[selectedShadcnCardKey]?.items ?? []}
                                    total = {triggerImprovements?.[selectedShadcnCardKey]?.total ?? 0}
                                    pageSize = {triggerImprovements?.[selectedShadcnCardKey]?.page_size ?? 0}
                                />
                            )}
                            
                        </div>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <div className="relative flex-1 min-w-[220px] max-w-sm">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input 
                                            placeholder="Search basepack..." 
                                            value={searchBP} 
                                            onChange={e => {
                                                setSearchBP(e.target.value);
                                                setPage(1);
                                            }} 
                                            className="pl-9" data-testid="input-bp-search" 
                                        />
                                        {searchBP && (
                                            <button 
                                                className="absolute right-3 top-1/2 -translate-y-1/2" 
                                                onClick={() =>{ 
                                                    setSearchBP("");
                                                    setPage(1);
                                                }}
                                                aria-label="Clear search"
                                            >
                                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                                            </button>
                                        )}
                                    </div>
                                     <Button
                                        className="gap-1.5" data-testid="button-toggle-filters"
                                        variant={showFilters ? "secondary" : "outline"} size="sm"
                                        onClick={()=>setShowFilters(prev => !prev)}
                                    >
                                        <Filter className="h-4 w-4" /> Filters
                                        {activeFilterCount > 0 && <span className="ml-1 bg-[#1f36c7] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{activeFilterCount}</span>}
                                    </Button>
                                    <div className="ml-auto flex items-center gap-2">
                                        <Button size="sm" variant="outline" className="gap-1.5" data-testid="button-export" onClick={()=>setIsOpenExporter(true)}>
                                            <Download className="h-3.5 w-3.5" /> Export
                                        </Button>
                                        
                                    </div>
                                </div>
                                {showFilters && (
                                    <div className="flex items-end gap-3 mt-4 pt-4 border-t flex-wrap">
                                        <FiltersField 
                                            config={overviewFilters}
                                            filters={filters}
                                            setFilterHandler={(key, value)=>{
                                                setFilters((prev: IFiltersState) => ({...prev, [key]: value,}));
                                                setPage(1);
                                                overViewRef.current?.resetExpand?.()
                                            }} 
                                            filterOptions={filterOptions}
                                        />
                                        {activeFilterCount > 0 && (
                                            <Button variant="ghost" size="sm" 
                                                onClick={() => resetFilters()} 
                                                data-testid="button-clear-filters"
                                            >
                                                <X className="h-3.5 w-3.5 text-muted-foreground" /> Clear all
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5">
                            <Activity className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />To change a basepack from 
                            <span className="font-semibold text-slate-600 mx-1">Draft → Active Pack</span>, 
                            click the pencil icon next to the status. A criteria check will run automatically.
                        </div>
                        <BasepackTable
                            ref={overViewRef}
                            page={page}
                            gridData={basepackGridData}
                            metaData={meta}
                            isLoading={isLoading}
                            handlePageChange={setPage}
                            onBasepackStatusChange={(bpId: TBasepackRowId, status: string)=>onBasepackStatusChange(bpId, status)}
                        />
                    </div>
                </div>
            </main>
            {isOpenExporter && (
                <BasepackDataExporter 
                    open={isOpenExporter}
                    onOpenChange={(isOpen)=>setIsOpenExporter(isOpen)}
                    basepacks={basepackGridData}
                    allBasepack={allBasepackData}
                />
            )}
            {activationTarget && (
                <ActivationCheckDialog 
                    bpId={activationTarget}
                    onOpenChange={()=>setActivationTarget(null)}
                />
            )}
        </div>
    )
}

export default Overview;