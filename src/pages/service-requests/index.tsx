import {useState, useMemo} from "react";
import PaidBibleContextHeader from "@/components/PaidBibleContextHeader";
import useServiceRequests from "@/controllers/useServiceRequests";
import useDebounce from "@/controllers/useDebounce";
import { IServiceRequestType } from "@/../shared/types/service-requests";
import ServiceRequestsTable from "./service-requests-table";
import {Search, X} from "lucide-react";
import clsx from "clsx";

const ServiceRequests = () => {
    const page_size = 10;
    const [page, setPage] = useState(1);
    const [selectedType, setSelectedType] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const debounceSearch = useDebounce(search, 700);

    const params = useMemo(()=>({
        type_id: selectedType,
        search: debounceSearch,
        page: page,
        page_size: page_size
    }),[selectedType, debounceSearch, page, page_size])

    const activeFilterCount = [
        selectedType !== null,
        search !== ""
    ].filter(Boolean).length;


    const {serviceRequestTypes, serviceRequestsResponse, isLoading} = useServiceRequests(params);

    
    return (
        <div className="w-full">
            <main className="flex-1 overflow-y-auto">
                <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                    <PaidBibleContextHeader />
                    <div className="space-y-5">

                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Service Requests</h2>
                                <p className="text-xs text-muted-foreground">
                                    All request types — status changes, geo/channel extensions, sourcing amendments
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {/** */}
                                {activeFilterCount > 0 && (
                                    <button
                                        className="inline-flex items-center justify-center whitespace-nowrap font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-transparent min-h-8 rounded-md h-7 text-xs px-2 gap-1"
                                        onClick={() => {
                                            setSelectedType(null);
                                            setSearch("")
                                        }}
                                    >
                                        <X className="h-3 w-3" /> Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                            <button
                                className={clsx(
                                    "text-xs px-3 py-1 rounded-full border transition-all font-medium",
                                    selectedType === null
                                        ? "bg-[#1f36c7] text-white border-[#1f36c7]"
                                        : "bg-white text-muted-foreground border-border hover:border-[#1f36c7]/50",
                                )}
                                onClick={() => setSelectedType(null)}
                            >
                                All Types
                            </button>
                            {(serviceRequestTypes ?? []).map((serviceRequestType: IServiceRequestType)=>(
                                <button
                                    key={`rqType-${serviceRequestType.id}`}
                                    className={clsx(
                                        "text-xs px-3 py-1 rounded-full border transition-all font-medium",
                                        selectedType === serviceRequestType.id
                                            ? "bg-[#1f36c7] text-white border-[#1f36c7]"
                                            : "bg-white text-muted-foreground border-border hover:border-[#1f36c7]/50",
                                    )}
                                    onClick={() => setSelectedType(serviceRequestType?.id ?? null)}
                                >
                                    {serviceRequestType.type}
                                </button>
                            ))}
                            <div className="relative ml-auto">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                                <input
                                    className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-7 pl-7 pr-7 text-xs w-44"
                                    data-testid="input-cbu-id-search"
                                    placeholder="Search…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                {search && (
                                    <button
                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                        onClick={() => setSearch("")}
                                        data-testid="button-clear-search"
                                        aria-label="clear search"
                                    >
                                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <ServiceRequestsTable 
                            isLoading={isLoading}
                            serviceRequestsResponse={serviceRequestsResponse}
                            page={page}
                            setPage={(page: number)=>setPage(page)}
                        />

                    </div>
                </div>
            </main>
        </div>
    );
}

export default ServiceRequests;