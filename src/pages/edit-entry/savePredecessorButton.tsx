import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useSavePredecessor } from "@/controllers/useSavePredecessor";

interface SavePredecessorButtonProps {
    readonly cbuId: string;
    readonly form: any;
    readonly entry: any;
    readonly selectedDepots: string[];
    readonly selectedGeo: string[];
    readonly channelMapping: Record<string, string[]>;
    readonly apiClusters: any[];
    readonly channelsData: any[];
    readonly onSuccess?: () => void;
    readonly sourcingMode?: string;
    readonly centralizedGeo?: string[];
    readonly centralizedDepots?: string[];
}

export function SavePredecessorButton({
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
}: Readonly<SavePredecessorButtonProps>) {
    const { handleSavePredecessor, isPending } = useSavePredecessor({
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
    });

    return (
        <Button
            onClick={handleSavePredecessor}
            disabled={isPending || !form?.predecessorCode}
            variant="outline"
            className="gap-2"
            data-testid="button-save-predecessor"
        >
            {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
        </Button>
    );
}
