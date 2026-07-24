import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import {
    type TransitionResponse,
    type BuildPayloadParams,
    buildCbuPayload,
    invalidateRelatedQueries,
} from "@/controllers/cbu-save-utils";


interface UseSaveAsDraftParams extends BuildPayloadParams {
    cbuId: string;
    onSuccess?: () => void;
}

export function useSaveAsDraft({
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
    financeInputs
}: Readonly<UseSaveAsDraftParams>) {
    const { toast } = useToast();
    const [isPending, setIsPending] = useState(false);

    const handleSaveAsDraft = async () => {
        if (!form || !entry) return;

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
                financeInputs
            });

            const res = await apiRequest<TransitionResponse>(
                "PATCH",
                `/api/v1/cbu-listings/${cbuId}`,
                payload
            );

            if (!res.success) {
                throw new Error(res.message ?? "Failed to save as draft");
            }

            invalidateRelatedQueries(cbuId);

            toast({
                title: `${entry?.cbuCode} saved as draft successfully`,
                className: "bg-emerald-400 text-white border-emerald-500",
            });

            onSuccess?.();
        } catch (error: any) {
            toast({
                title: "Save as Draft Failed",
                description: error.message || "An error occurred while saving the draft",
                variant: "destructive",
            });
        } finally {
            setIsPending(false);
        }
    };

    return { handleSaveAsDraft, isPending };
}
