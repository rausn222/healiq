import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/services/api";
import {
    IOverviewParams, IBasepacksQueryData, IBasepackStatus,
    ITriggerImprovementsQueryData, IUseOverViewProps,
    IBasepackData
} from "@/../shared/types/overview";



const useOverview = ({params}: IUseOverViewProps) => {
    const { toast } = useToast();

    const buildQueryParams = (obj: IOverviewParams) => {
        const queryParams = new URLSearchParams();
        Object.entries(obj).forEach(([key, value]) => {
            if (value === undefined || value === null || value === "") return;
            if(Array.isArray(value) && value.length > 0){
                value.forEach((val: string)=>{
                    queryParams.append(key, String(val));
                })
            }else{
                queryParams.append(key, String(value));
            }
        });
        const queryString = queryParams.toString();
        return queryString;
    }


    const { data: combineFilters } = useQuery<any, Error>({
        queryKey: ["combineFilters"],
        queryFn: async (): Promise<any> => {
            const res = await apiFetch(`${API_BASE}/api/v1/master-data/combined`);
            const json = await res?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks");
            }
            return {
                clusters: json?.data?.clusters ?? [],
                channels: json?.data?.channels ?? [],
                business_groups: json?.data?.business_groups ?? [],
                statuses: json?.data?.statuses ?? [],
                sales_categories: json?.data?.sales_categories ?? [],
                small_c:  json?.data?.small_c ?? [],
                format: json?.data?.format ?? [],
                customer_chain: json?.data?.customer_chain ?? []
            };
        }
    });

    const { data: basepackStatus } = useQuery<IBasepackStatus, Error>({
        queryKey: ["basepackStatus"],
        queryFn: async (): Promise<IBasepackStatus> => {
            const res = await apiFetch(`${API_BASE}/api/v1/paid-bible/basepacks/summary`);
            const json = await res?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks Summary",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks Summary");
            }
            return {
                activeCount: json?.data?.active_count ?? 0,
                draftCount: json?.data?.draft_count ?? 0,
                mstnClearedCount: json?.data?.mstn_cleared_count ?? 0,
                currentMoc: json?.data?.current_moc ?? "",
            }
        },
        placeholderData: keepPreviousData,
    })

    const { data, isLoading } = useQuery<IBasepacksQueryData, Error>({
        queryKey: ["basepacks", params],
        queryFn: async (): Promise<IBasepacksQueryData> => {
            const queryString = buildQueryParams(params);
            const res = await apiFetch(`${API_BASE}/api/v1/paid-bible/basepacks?sort_by=basepack_code&sort_order=asc&${queryString}`);
            const json = await res?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks");
            }
            return {
                basepacks: json?.data ?? [],
                meta: json?.meta,
            };
        },
        placeholderData: keepPreviousData,
    });

    const totalBasepacks = data?.meta?.total ?? 0;

    const { data: allBasepack = [] } = useQuery<IBasepackData[], Error>({
        queryKey: ["allBasepacks", totalBasepacks],
        queryFn: async (): Promise<IBasepackData[]> => {
            const res = await apiFetch(
                `${API_BASE}/api/v1/paid-bible/basepacks?sort_by=basepack_code&sort_order=asc&page=1&page_size=${totalBasepacks}`
            );

            const json = await res?.json();

            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch all basepacks",
                    variant: "destructive",
                });

                throw new Error(json.error || "Failed to fetch all basepacks");
            }

            return json?.data ?? [];
        },
        enabled: totalBasepacks > 0,
        placeholderData: keepPreviousData,
    });

    const { data: triggerImprovements, isLoading: triggerImprovementsLoading } = useQuery<ITriggerImprovementsQueryData, Error>({
        queryKey: ["triggerImprovements"],
        queryFn: async () => {

            const [priceInactiveRes, slobRiskRes, mstnClearancePendingRes] = await Promise.allSettled([
                apiFetch(`${API_BASE}/api/v1/paid-bible/price-inactive/pending`),
                apiFetch(`${API_BASE}/api/v1/paid-bible/slob-risk`),
                apiFetch(`${API_BASE}/api/v1/paid-bible/mstn-clearance/pending`)
            ]);

            const priceInactive = priceInactiveRes.status === "fulfilled" &&  priceInactiveRes?.value 
                ? await priceInactiveRes.value.json() 
                : null;

            const slobRisk = slobRiskRes.status === "fulfilled" && slobRiskRes?.value 
                ? await slobRiskRes.value.json()  
                : null;
                
            const mstnClearancePending =  mstnClearancePendingRes.status === "fulfilled" &&  mstnClearancePendingRes?.value
                ? await  mstnClearancePendingRes.value.json()
                : null;
                
            return {
                priceInactive,
                slobRisk,
                mstnClearancePending,
            };
        },
        placeholderData: keepPreviousData,
    })


    return {
        combineFilters, basepackStatus,
        basepacks: data?.basepacks ?? [], 
        meta: data?.meta,
        allBasepack, 
        triggerImprovements,
        triggerImprovementsLoading,
        isLoading,
    };
}

export default useOverview;