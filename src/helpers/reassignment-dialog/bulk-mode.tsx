import { AssignedChip, BgHeader, PlannerSelect } from "./reassignment-dialog-helper";

export function BulkAssignments({ bgList, entriesByBg, availablePlanners, bulkAssignees, applyToBg, }: any) {
  return (
    <>
      {bgList.map((bg) => {
        const bgEntries = entriesByBg[bg];
        const bgPlanners = availablePlanners.filter((p: any) =>
          p.departments?.includes(bg)
        );
        return (
          <BulkBgSection
            key={bg}
            bg={bg}
            bgEntries={bgEntries}
            bgPlanners={bgPlanners}
            bulkAssignees={bulkAssignees}
            applyToBg={applyToBg}
            availablePlanners={availablePlanners}
          />
        );
      })}
    </>
  );
}

export function BulkBgSection({ bg, bgEntries, bgPlanners, bulkAssignees, applyToBg, availablePlanners, }: any) {
  return (
    <div className="rounded-xl border overflow-hidden">
      <BgHeader bg={bg} count={bgEntries.length} />
      <div className="px-4 py-3 border-b bg-card">
        <PlannerSelect
          value={bulkAssignees[bg] || ""}
          onChange={(v) => applyToBg(bg, v)}
          planners={availablePlanners}
          businessGroup={bg}
          testId={`select-bulk-assignee-${bg}`}
        />
        {bgPlanners.length === 0 && (
          <p className="text-xs text-destructive">
            No active planners
          </p>
        )}
      </div>
      <div className="divide-y">
        {bgEntries.map((entry: any, i: number) => (
          <BulkEntryRow
            key={entry.cbu_id}
            entry={entry}
            index={i}
            assigned={bulkAssignees[bg]}
          />
        ))}
      </div>
    </div>
  );
}
export function BulkEntryRow({ entry, index, assigned }: any) {
  return (
    <div className={index % 2 === 0 ? "bg-background" : "bg-muted/20"}>
      <span>{entry.cbu_code}</span>
      {assigned ? (
        <AssignedChip name={assigned} />
      ) : (
        <span>Unassigned</span>
      )}
    </div>
  );
}