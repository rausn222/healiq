import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { apiFetch } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { IServiceRequestDetail, IServiceRequestApproval } from "@/../shared/types/service-requests";

const useServiceRequestDetail = (srNumber: string) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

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

    const cbuCode = srDetail?.cbu_code ?? "";

    const {data: srApproval, isLoading: isApprovalLoading} = useQuery<IServiceRequestApproval[], Error>({
        queryKey: ["srApproval", srNumber],
        queryFn: async (): Promise<IServiceRequestApproval[]> => {
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests/approvals/${srNumber}`);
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
    })

    

    const confirmApproveCancleHandler = useMutation<any, Error, any>({
        mutationFn: async (payload): Promise<any> => {
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests/approval-action/${srNumber}`, {
                method: "POST",
                body: JSON.stringify(payload),
            });
            const json = await res?.json();

            if (!json?.success) {
                throw new Error(json?.error?.message || "Failed to raise service request");
            }
            return json.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["serviceRequestDetail", srNumber],
            });
            await queryClient.invalidateQueries({
                queryKey: ["srApproval", srNumber],
            });
            await queryClient.invalidateQueries({
                queryKey: ["serviceRequestsResponse"],
            });
            await queryClient.invalidateQueries({
                queryKey: ["raisedAmendments", cbuCode],
            });
            toast({
                title: "Success",
                description: "Request Approved successfully",
            });
        },

        onError: (error) => {
            toast({
                title: "Failed",
                description: error.message || "Something went wrong",
                variant: "destructive",
            });
        },
    })

    return { 
        srDetail, isLoading, isError,
        srApproval, isApprovalLoading,
        confirmApproveCancleHandler
    };
};

export default useServiceRequestDetail;
