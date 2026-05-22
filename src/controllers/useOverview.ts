import { useLocation } from "wouter";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";

interface IParams {
    basepack_status: string;
    cluster_name: string;
    channel_code: string;
    basepack_code: string;
    business_group: string;
    mstn: string;
    search: string;
    page: number
}


const useOverview = (params: IParams) => {
    const [, navigate] = useLocation();

    const buildQueryParams = (obj: IParams) => {
        const queryParams = new URLSearchParams();
        Object.entries(obj).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                queryParams.append(key, String(value));
            }
        });

        const queryString = queryParams.toString();

        return queryString;
    }



    const {data: statuses} = useQuery<any>({
        queryKey: ["/api/v1/paid-bible/statuses"],
    })

    const {data: channels} = useQuery<any>({
        queryKey: ["/api/v1/master-data/channels"],
    })

    const {data: clusters} = useQuery<any>({
        queryKey: ["/api/v1/master-data/clusters"],
    })

    const {data: bgs} = useQuery<any>({
        queryKey: ["/api/v1/master-data/business-groups/all"],
    })

    const {data, isLoading} = useQuery<any>({
        queryKey: ["basepacks", params],
        queryFn: async () => {
            const queryString = buildQueryParams(params);

            const res = await fetch(`${API_BASE}/api/v1/paid-bible/basepacks?sort_by=basepack_code&sort_order=asc&page_size=20`, {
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
            console.log(json)
            return {basepacks: json?.data, meta: json?.meta};
        },
        placeholderData: keepPreviousData
    })


    return {
        statuses: statuses?.data || [],
        channels: channels?.data || [],
        clusters: clusters?.data || [],
        bgs: bgs?.data || [],
        basepacks: data?.basepacks ?? [], 
        meta: data?.meta,
        isLoading
    };
}

export default useOverview;