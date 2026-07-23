import { Dispatch, SetStateAction } from "react";
import { DateInput } from "@/components/ui/date-input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatDateForInput } from "@/utils/paidbible_utils";
import { type TDataField } from "@/../shared/types/amendment-request";

interface BusinessJustificationEditProps {
    effectiveDate: TDataField;
    businessJustification: string; 
    setEffectiveDate: Dispatch<SetStateAction<TDataField>>;
    setBusinessJustification: Dispatch<SetStateAction<string>>;
}

interface BusinessJustificationReviewProps {
    effectiveDate: TDataField;
    businessJustification: string; 
}


export const BusinessJustificationEdit = ({
    effectiveDate, setEffectiveDate,
    businessJustification, setBusinessJustification
}:BusinessJustificationEditProps) => {

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return (
        <div className="space-y-5 p-2">
            {/* Effective Date */}
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-800">
                    Effective Date <span className="text-red-500">*</span>
                </Label>
                <DateInput
                    value={formatDateForInput(effectiveDate)}
                    className="h-9 w-full max-w-[220px] rounded-md border border-input bg-background px-3 text-sm"
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    min={formatDateForInput(tomorrow)}
                />
                <p className="max-w-2xl text-xs leading-5 text-muted-foreground">
                    Must be a future date. The Supply Planner may adjust this during feasibility review.
                </p>
            </div>
            {/* Business Justification */}
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-800">
                    Business Justification <span className="text-red-500">*</span>
                </Label>
                <Textarea
                    className="min-h-[90px] resize-none text-sm"
                    placeholder="Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
                    rows={4}
                    value={businessJustification}
                    onChange={(e) => setBusinessJustification(e.target.value)}
                />
            </div>
        </div>
    )
}


export const BusinessJustificationReview = ({
    effectiveDate, businessJustification
}: BusinessJustificationReviewProps) => {
    return (
        <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
            <div className="grid gap-5 md:grid-cols-[220px_1fr]">
                {/* Effective Date */}
                <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Effective Date</p>
                    <p className="inline-flex rounded-md border border-slate-200 bg-muted/30 px-3 py-1.5 text-sm font-medium text-slate-800">
                        {effectiveDate ? formatDateForInput(effectiveDate) : "-"}
                    </p>
                </div>
                {/* Business Justification */}
                <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Business Justification</p>
                    <p className="rounded-lg border border-slate-200 bg-muted/30 px-3 py-2 text-sm leading-6 text-slate-700">
                        {businessJustification ?? "-"}
                    </p>
                </div>
            </div>
        </div>
    )
}