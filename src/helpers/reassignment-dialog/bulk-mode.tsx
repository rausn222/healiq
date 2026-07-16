import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AssignedChip, BgHeader, PlannerSelect } from "./reassignment-dialog-helper";

export function BulkAssignments({ bgList, entriesByBg, availablePlanners, bulkAssignees, applyToBg, }: any) {
  return (
    <>
      {bgList.map((bg) => {
        const bgEntries = entriesByBg[bg];
        return (
          <BulkBgSection
            key={bg}
            bg={bg}
            bgEntries={bgEntries}
            bulkAssignees={bulkAssignees}
            applyToBg={applyToBg}
            availablePlanners={availablePlanners}
          />
        );
      })}
    </>
  );
}

export function BulkBgSection({ bg, bgEntries, bulkAssignees, applyToBg, availablePlanners, }: any) {
  const { data: bgData } = useQuery<any>({ queryKey: ["api", "v1", "master-data", "business-groups", "all"] });

  // Include planners from the parent BG when the CBU's BG is a child BG.
  const bgPlanners = useMemo(() => {
    const bgList: any[] = bgData?.data || [];
    const bgItem = bgList.find((b: any) => b.short_description === bg || b.name === bg);
    const parentBgItem = bgItem?.parent_group
      ? bgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group))
      : null;
    const parentBG: string | null = parentBgItem?.short_description || null;
    return availablePlanners.filter((p: any) => {
      if (!p.isActive) return false;
      const isSuperUser = p.roles?.some((r: any) => r.role_name === "Super User");
      if (isSuperUser) return true;
      return p.departments?.includes(bg) || (parentBG !== null && p.departments?.includes(parentBG));
    });
  }, [availablePlanners, bg, bgData]);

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
    <div className={`flex items-center justify-between px-4 py-2 text-sm ${index % 2 === 0 ? "bg-background" : "bg-muted/20"}`}>
      <span>{entry.cbu_code}</span>
      {assigned ? (
        <AssignedChip name={assigned} />
      ) : (
        <span>Unassigned</span>
      )}
    </div>
  );
}