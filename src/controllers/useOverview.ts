import { useLocation } from "wouter";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {IOverviewParams, IBasepacksQueryData, IBasepackStatus} from "@/../shared/types/overview";



const useOverview = (params: IOverviewParams) => {
    const [, navigate] = useLocation();
    const { toast } = useToast();


    const buildQueryParams = (obj: IOverviewParams) => {
        const queryParams = new URLSearchParams();
        Object.entries(obj).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                queryParams.append(key, String(value));
            }
        });
        const queryString = queryParams.toString();
        return queryString;
    }


    const {data: combineFilters} = useQuery<any, Error>({
        queryKey: ["combineFilters"],
        queryFn: async (): Promise<any> => {
            try{
                const res = await fetch(`${API_BASE}/api/v1/master-data/combined`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("id_token")}`,
                    },
                });

                if (res.status === 401) {
                    localStorage.removeItem("id_token");
                    navigate("/", { replace: true });
                    throw new Error("Unauthorized");
                }

                const json = await res.json();
                return {
                    clusters: json?.data?.clusters ?? [], 
                    channels: json?.data?.channels ?? [],
                    business_groups: json?.data?.business_groups ?? [],
                    statuses: json?.data?.statuses ?? []
                };
            } catch (err) {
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
        }

    });


    const {data: basepackStatus} = useQuery<IBasepackStatus, Error>({
        queryKey: ["basepackStatus"],
        queryFn: async (): Promise<IBasepackStatus> => {
            try {

                const res = await fetch(`${API_BASE}/api/v1/paid-bible/basepacks/summary`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("id_token")}`,
                    },
                });

                if (res.status === 401) {
                    localStorage.removeItem("id_token");
                    navigate("/", { replace: true });
                    throw new Error("Unauthorized");
                }

                const json = await res.json();
                return {
                    activeCount: json?.data?.active_count ?? 0,
                    draftCount: json?.data?.draft_count ?? 0,
                    mstnClearedCount: json?.data?.mstn_cleared_count ?? 0,
                    currentMoc: json?.data?.current_moc ?? "",
                }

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
        placeholderData: keepPreviousData,
    })


    const { data, isLoading} = useQuery<IBasepacksQueryData, Error>({
        queryKey: ["basepacks", params],
        queryFn: async (): Promise<IBasepacksQueryData> => {
            try {
                const queryString = buildQueryParams(params);

                const res = await fetch(
                    `${API_BASE}/api/v1/paid-bible/basepacks?sort_by=basepack_code&sort_order=asc&${queryString}`,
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

                return {
                    basepacks: json?.data ?? [],
                    meta: json?.meta,
                };
            } catch (err) {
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
        placeholderData: keepPreviousData,
    });




    return {
        combineFilters, basepackStatus,
        basepacks: data?.basepacks ?? [], 
        meta: data?.meta,
        isLoading
    };
}

export default useOverview;