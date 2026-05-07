
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TOP_CHANNELS, MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { Lock } from "lucide-react";

export const getAvailableDepots = (
    selectedGeographies: string[],
    clusters: any[]
): string[] => {
    if (!selectedGeographies.length || !clusters?.length) return [];

    const DEPOT_KEY_SEPARATOR = "::";
    const depotSet = new Set<string>();

    clusters.forEach(cluster => {
        if (selectedGeographies.includes(cluster.cluster_name)) {
            cluster.depots?.forEach((depot: any) => {
                const prefixedKey = `${cluster.cluster_name}${DEPOT_KEY_SEPARATOR}${depot.depot_code}`;
                depotSet.add(prefixedKey);
            });
        }
    });

    return Array.from(depotSet).sort((a, b) => a.localeCompare(b));
};


export function getStatusVariant(status: string | null): "default" | "secondary" | "destructive" | "outline" {
    switch (status) {
        case "Active": return "default";
        case "Draft": return "secondary";
        case "Production Started": return "outline";
        case "Pricing Updated": return "outline";
        case "FTR Approved": return "default";
        case "Stock Movement Initiated": return "default";
        case "Network transition complete": return "default";
        default: return "secondary";
    }
}
export function FormField({ label, hint, children }: Readonly<{ label: string; hint?: string; children: React.ReactNode }>) {
    return (
        <div className="space-y-1.5">
            <Label className="text-sm font-medium">{label}</Label>
            {children}
            {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
        </div>
    );
}

export function ReadOnlyField({ label, value, testId }: Readonly<{ label: string; value: string | null | undefined; testId: string }>) {
    return (
        <div className="space-y-1.5">
            <Label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Lock className="h-3 w-3" />
                {label}
            </Label>
            <Input value={value || "-"} disabled className="bg-muted/40 cursor-not-allowed" data-testid={testId} />
        </div>
    );
}

export const sortChannels = (channels: string[]): string[] => {
    const topChannelCodes = TOP_CHANNELS.map(c => c.code);
    const mtSubChannelCodes = MT_SUB_CHANNELS.map(c => c.code);

    const nonMtChannels = channels.filter(c => !mtSubChannelCodes.includes(c));
    const mtChannels = channels.filter(c => mtSubChannelCodes.includes(c));

    // Sort non-MT channels according to TOP_CHANNELS order
    const sortedNonMt = nonMtChannels.toSorted(
        (a, b) => topChannelCodes.indexOf(a) - topChannelCodes.indexOf(b)
    );

    // Sort MT channels according to MT_SUB_CHANNELS order
    const sortedMt = mtChannels.toSorted(
        (a, b) => mtSubChannelCodes.indexOf(a) - mtSubChannelCodes.indexOf(b)
    );

    return [...sortedNonMt, ...sortedMt];
};

export interface ColPillProps {
    label: string;
    state: boolean | "indeterminate";
}