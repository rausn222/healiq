import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/services/api";

import { IServiceRequestType, IUseServiceRequestsProps, IServiceRequestsResponse } from "@/../shared/types/service-requests";

const useServiceRequests = (params: IUseServiceRequestsProps) => {
    const { toast } = useToast();

    const buildQueryParams = (obj: IUseServiceRequestsProps) => {
        const queryParams = new URLSearchParams();
            Object.entries(obj).forEach(([key, value]) => {
                if (value === undefined || value === null || value === "") return;
                queryParams.append(key, value);
            });
        const queryString = queryParams.toString();
        return queryString;
    }

    const {data: serviceRequestTypes} = useQuery<IServiceRequestType[], Error>({
        queryKey: ["serviceRequestTypes"],
        queryFn: async (): Promise<IServiceRequestType[]> => {
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests/types`);
            const json = await res?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks");
            }
            return json?.data ?? []
        },
        placeholderData: keepPreviousData,
    })

    const {data: serviceRequestsResponse, isLoading } = useQuery<IServiceRequestsResponse, Error>({
        queryKey: ["serviceRequestsResponse", params],
        queryFn: async (): Promise<IServiceRequestsResponse> => {
            const queryString = buildQueryParams(params);
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests?sort_by=created_at&sort_order=desc&${queryString}`);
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
                serviceRequests: json?.data ?? [],
                metaData: json?.meta ?? null
            }
        }
    })

    return {
        serviceRequestTypes,
        serviceRequestsResponse,
        isLoading
    }

}



export default useServiceRequests;