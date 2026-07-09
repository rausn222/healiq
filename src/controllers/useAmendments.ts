import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/services/api";
import {
    IUseAmendmentExtendedProps,
    IRaisedAmendment,
} from "@/../shared/types/amendment-request";



const useAmendment = ({ cubCode, onOpenChange }: IUseAmendmentExtendedProps) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: raisedAmendments, isLoading } = useQuery<IRaisedAmendment, Error>({
        queryKey: ["raisedAmendments", cubCode],
        queryFn: async (): Promise<IRaisedAmendment> => {
            const res = await apiFetch(
                `${API_BASE}/api/v1/service-requests/by-cbu?cbu_code=${cubCode}`
            );

            const json = await res?.json();

            if (!json.success) {
                toast({
                    title: "Failed",
                    description: json.error || "Failed to fetch basepacks",
                    variant: "destructive",
                });
                throw new Error(json.error || "Failed to fetch basepacks");
            }
            return json?.data ?? {};
        },
    });

    const raiseServiceRequestHandler = useMutation<any, Error, any>({
        mutationFn: async (payload): Promise<any> => {
            const res = await apiFetch(`${API_BASE}/api/v1/service-requests/raise`, {
                method: "POST",
                body: JSON.stringify(payload),
            });
            const json = await res?.json();

            if (!json?.success) {
                throw new Error(json?.error || "Failed to raise service request");
            }

            return json.data;
        },

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["raisedAmendments"],
            });
            await queryClient.invalidateQueries({
                queryKey: ["serviceRequestsResponse"],
            });
            toast({
                title: "Success",
                description: "Data created successfully",
            });
        },

        onError: (error) => {
            toast({
                title: "Failed",
                description: error.message || "Something went wrong",
                variant: "destructive",
            });
        },
    });

    return {
        isLoading,
        raisedAmendments,
        raiseServiceRequestHandler,
    };
};

export default useAmendment;