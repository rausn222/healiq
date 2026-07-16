import { useQuery } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { apiFetch } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { IServiceRequestDetail } from "@/../shared/types/service-requests";

const useServiceRequestDetail = (srNumber: string) => {
    const { toast } = useToast();

    const { data: srDetail, isLoading, isError } = useQuery<IServiceRequestDetail, Error>({
        queryKey: ["serviceRequestDetail", srNumber],
        queryFn: async (): Promise<IServiceRequestDetail> => {
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests/detail/${srNumber}`);
            const json = await res?.json();
            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch service request detail",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch service request detail");
            }
            return json?.data ?? null;
        },
        enabled: !!srNumber,
    });

    return { srDetail, isLoading, isError };
};

export default useServiceRequestDetail;
