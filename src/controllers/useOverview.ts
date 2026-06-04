import { useLocation } from "wouter";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import {IOverviewParams} from "@/../shared/types/overview";



const useOverview = (params: IOverviewParams) => {
    const [, navigate] = useLocation();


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


    const {data: combineFilters} = useQuery<any>({
        queryKey: ["combineFilters"],
        queryFn: async () => {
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
        }

    });

    const {data, isLoading} = useQuery<any>({
        queryKey: ["basepacks", params],
        queryFn: async () => {
            const queryString = buildQueryParams(params);
            const res = await fetch(`${API_BASE}/api/v1/paid-bible/basepacks?sort_by=basepack_code&sort_order=asc&${queryString}`, {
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
            return {basepacks: json?.data, meta: json?.meta};
        },
        placeholderData: keepPreviousData
    })

    return {
        combineFilters,
        basepacks: data?.basepacks ?? [], 
        meta: data?.meta,
        isLoading
    };
}

export default useOverview;