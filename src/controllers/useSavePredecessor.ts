import { API_BASE, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import {
    type TransitionResponse,
    type BuildPayloadParams,
    buildCbuPayload,
    invalidateRelatedQueries,
} from "@/controllers/cbu-save-utils";

interface UseSavePredecessorParams extends BuildPayloadParams {
    cbuId: string;
    onSuccess?: () => void;
}

export function useSavePredecessor({
    cbuId,
    form,
    entry,
    selectedDepots,
    selectedGeo,
    channelMapping,
    apiClusters,
    channelsData,
    onSuccess,
    sourcingMode,
    centralizedGeo,
    centralizedDepots,
}: UseSavePredecessorParams) {
    const { toast } = useToast();
    const [isPending, setIsPending] = useState(false);

    const handleSavePredecessor = async () => {
        if (!form || !entry) return;
        if (!form.predecessorCode) {
            toast({
                title: "Predecessor Code Required",
                description: "Please select a predecessor code before saving",
                variant: "destructive",
            });
            return;
        }

        try {
            setIsPending(true);

            const payload = buildCbuPayload({
                form,
                entry,
                selectedGeo,
                selectedDepots,
                channelMapping,
                apiClusters,
                channelsData,
                sourcingMode,
                centralizedGeo,
                centralizedDepots,
            });

            const res = await apiRequest<TransitionResponse>(
                "PATCH",
                `/api/v1/cbu-listings/${cbuId}`,
                payload
            );

            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`] });

            if (!res.success) {
                throw new Error(res.message ?? "Failed to save predecessor");
            }

            invalidateRelatedQueries(cbuId);

            toast({
                title: `${entry?.cbuCode} predecessor saved successfully`,
                className: "bg-emerald-400 text-white border-emerald-500",
            });

            onSuccess?.();
        } catch (error: any) {
            toast({
                title: "Save Predecessor Failed",
                description: error.message || "An error occurred while saving the predecessor",
                variant: "destructive",
            });
        } finally {
            setIsPending(false);
        }
    };

    return { handleSavePredecessor, isPending };
}
