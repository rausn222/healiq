import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useSaveAsDraft } from "@/controllers/useSaveAsDraft";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

interface SaveAsDraftButtonProps {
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
    readonly financeInputs?: IFinanceInput;
}

export function SaveAsDraftButton({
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
    financeInputs,
}: Readonly<SaveAsDraftButtonProps>) {
    const { handleSaveAsDraft, isPending } = useSaveAsDraft({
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
    });

    return (
        <Button
            onClick={handleSaveAsDraft}
            disabled={isPending}
            variant="outline"
            className="gap-2"
            data-testid="button-save-as-draft"
        >
            {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4" />}
            Save as Draft
        </Button>
    );
}
