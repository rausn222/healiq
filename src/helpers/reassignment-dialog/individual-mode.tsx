import { CheckCircle2 } from "lucide-react";
import { PlannerSelect } from "./reassignment-dialog-helper";

export function IndividualEntryRow({ entry, index, individual, setIndividual, availablePlanners, }: any) {
    const assigned = individual[entry.cbu_id];
    return (
        <div
            className={
                index % 2 === 0
                    ? "grid grid-cols-[auto_1fr_auto_200px] gap-3 px-4 py-3 bg-background"
                    : "grid grid-cols-[auto_1fr_auto_200px] gap-3 px-4 py-3 bg-muted/20"
            }
            data-testid={`row-reassign-entry-${entry.cbu_id}`}
        >
            {/* Row number */}
            <div className="h-6 w-6 rounded-md bg-muted border text-[11px] flex items-center justify-center">
                {index + 1}
            </div>

            {/* Entry info */}
            <div>
                <span className="text-sm font-semibold font-mono">
                    {entry.cbu_code}
                </span>
            </div>

            {/* Check indicator */}
            <div className="w-5 flex justify-center">
                {assigned ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                )}
            </div>

            {/* Planner select */}
            <PlannerSelect
                value={assigned ?? ""}
                onChange={(v) =>
                    setIndividual((prev: any) => ({
                        ...prev,
                        [entry.cbu_id]: v,
                    }))
                }
                planners={availablePlanners}
                businessGroup={entry.business_group}
                size="sm"
                testId={`select-assignee-${entry.id}`}
            />
        </div>
    );
}
export function IndividualBgSection({ bg, bgEntries, individual, setIndividual, availablePlanners, }: any) {
    return (
        <div className="rounded-xl border overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[auto_1fr_auto_200px] px-4 py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <div />
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-[#1f36c7]" />
                    <span className="text-sm font-bold text-[#1f36c7]">{bg}</span>
                    <span className="text-xs text-muted-foreground">
                        ({bgEntries.length})
                    </span>
                </div>
                <div />
                <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                    Assign To
                </span>
            </div>

            {/* Rows */}
            <div className="divide-y">
                {bgEntries.map((entry: any, i: number) => (
                    <IndividualEntryRow
                        key={entry.cbu_id}
                        entry={entry}
                        index={i}
                        individual={individual}
                        setIndividual={setIndividual}
                        availablePlanners={availablePlanners}
                    />
                ))}
            </div>
        </div>
    );
}

export function IndividualAssignments({ bgList, entriesByBg, availablePlanners, individual, setIndividual, }: any) {
    return (
        <>
            {bgList.map((bg:any) => (
                <IndividualBgSection
                    key={bg}
                    bg={bg}
                    bgEntries={entriesByBg[bg]}
                    individual={individual}
                    setIndividual={setIndividual}
                    availablePlanners={availablePlanners}
                />
            ))}
        </>
    );
}