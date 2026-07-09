import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogTitle, DialogDescription, } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Users, LayoutList, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReassignmentDialogProps } from "@shared/types/reassignment-dialog";
import { triggerBody, triggerLabel } from "@/helpers/reassignment-dialog/reassignment-dialog-helper";
import { BulkAssignments } from "@/helpers/reassignment-dialog/bulk-mode";
import { IndividualAssignments } from "@/helpers/reassignment-dialog/individual-mode";

function plannerMatchesBg(p: any, bg: string, parentBG: string | null): boolean {
  if (!p.isActive) return false;
  const isSuperUser = (p.roles as any)?.some((r: any) => r.role_name === "Super User");
  if (isSuperUser) return true;
  return p.departments?.includes(bg) || (parentBG !== null && p.departments?.includes(parentBG));
}

export function ReassignmentDialog({ open, onCancel, onConfirm, affectedEntries, availablePlanners, trigger, userName, isPending, keepBgs, }: Readonly<ReassignmentDialogProps>) {
  const [mode, setMode] = useState<"bulk" | "individual">("individual");
  // Per-BG bulk assignees: { [businessGroup]: plannerName }
  const [bulkAssignees, setBulkAssignees] = useState<Record<string, string>>({});
  const [individual, setIndividual] = useState<Record<string, string>>({});

  const allEntriesArr: any[] = useMemo(
    () => Array.isArray(affectedEntries) ? affectedEntries : [...affectedEntries],
    [affectedEntries]
  );

  // Entries that must be reassigned (outside NP's new BGs — keepBgs is pre-expanded to include child BGs)
  const requiredEntries: any[] = useMemo(
    () => keepBgs?.length ? allEntriesArr.filter((e: any) => !keepBgs.includes(e.business_group)) : allEntriesArr,
    [allEntriesArr, keepBgs]
  );

  // Entries that stay with the user (in NP's new BGs or any child BG thereof)
  const keptEntries: any[] = useMemo(
    () => keepBgs?.length ? allEntriesArr.filter((e: any) => keepBgs.includes(e.business_group)) : [],
    [allEntriesArr, keepBgs]
  );

  // Group REQUIRED entries by business_group (only these go to bulk/individual modes)
  const entriesByBg = useMemo(() => {
    const groups: Record<string, any[]> = {};
    requiredEntries.forEach((e: any) => {
      const bg = e.business_group || "Unknown BG";
      if (!groups[bg]) groups[bg] = [];
      groups[bg].push(e);
    });
    return groups;
  }, [requiredEntries]);

  const bgList = useMemo(() => Object.keys(entriesByBg).sort((a, b) => a.localeCompare(b)), [entriesByBg]);

  // Progress counts are based on REQUIRED entries only
  const totalEntries: number = requiredEntries.length;

  const assignedCount = useMemo(() => {
    if (mode === "bulk") {
      return requiredEntries.filter((e: any) => !!bulkAssignees[e.business_group || "Unknown BG"]).length;
    }
    return requiredEntries.filter((e: any) => !!individual[e.cbu_id]).length;
  }, [mode, bulkAssignees, individual, requiredEntries]);

  // allAssigned is true when all REQUIRED entries are assigned (or there are none)
  const allAssigned = totalEntries === 0 || assignedCount === totalEntries;

  // handleConfirm only sends assignments for REQUIRED entries
  const handleConfirm = () => {
    const assignments: Record<string, string> = {};
    requiredEntries.forEach((e: any) => {
      const bg = e.business_group || "Unknown BG";
      assignments[e.cbu_id] = mode === "bulk" ? (bulkAssignees[bg] ?? "") : (individual[e.cbu_id] ?? "");
    });
    onConfirm(assignments);
  };

  // Apply a planner to all entries within a specific BG
  const applyToBg = (bg: string, name: string) => {
    setBulkAssignees((prev) => ({ ...prev, [bg]: name }));
    // Keep individual in sync so switching modes preserves selections
    setIndividual((prev) => {
      const next = { ...prev };
      (entriesByBg[bg] || []).forEach((e: any) => { next[e.cbu_id] = name; });
      return next;
    });
  };

  const { data: bgData } = useQuery<any>({ queryKey: ["api", "v1", "master-data", "business-groups", "all"] });

  // Check if any REQUIRED BG has zero available planners (keepBgs BGs don't need planners).
  // Also checks the parent BG so child-BG entries aren't falsely flagged as having no planners.
  const bgsWithNoPlanners = useMemo(() => {
    const masterBgList: any[] = bgData?.data || [];
    return bgList.filter((bg) => {
      const bgItem = masterBgList.find((b: any) => b.short_description === bg || b.name === bg);
      const parentBgItem = bgItem?.parent_group
        ? masterBgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group))
        : null;
      const parentBG: string | null = parentBgItem?.short_description || null;
      return availablePlanners.filter((p) => plannerMatchesBg(p, bg, parentBG)).length === 0;
    });
  }, [bgList, availablePlanners, bgData]);
  const noPlanners = totalEntries > 0 && availablePlanners.length === 0;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onCancel(); }}>
      <DialogContent
        className="flex flex-col p-0 gap-0 overflow-hidden rounded-xl [&>button]:text-white [&>button]:bg-white/20 [&>button]:rounded-full [&>button]:p-1 [&>button]:opacity-90 [&>button:hover]:bg-white/35 [&>button:hover]:opacity-100"
        style={{ maxWidth: "780px", width: "95vw", maxHeight: "88vh" }}
      >
        {/* ── Header banner ─────────────────────────────────── */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-5 shrink-0">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-white font-bold text-lg leading-tight mb-0.5">
                Reassignment Required — {triggerLabel(trigger)}
              </DialogTitle>
              <DialogDescription className="text-amber-100 text-sm leading-relaxed">
                {triggerBody(trigger, userName)}
              </DialogDescription>
            </div>
          </div>

          {/* Progress pill — only counts required entries */}
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${totalEntries ? (assignedCount / totalEntries) * 100 : 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-white shrink-0">
              {totalEntries === 0 ? "All entries stay with you" : `${assignedCount} / ${totalEntries} reassigned`}
            </span>
          </div>
        </div>

        {/* ── Body ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 min-h-0">

          {/* "Stays with you" info block — shown when some entries are in NP's own BGs */}
          {keptEntries.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-800">
                  {keptEntries.length} {keptEntries.length === 1 ? "entry stays" : "entries stay"} with you
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  These CBUs are in your new Network Planner BG ({keepBgs?.join(", ")}) and will remain assigned to you.
                </p>
              </div>
            </div>
          )}

          {/* Mode toggle — only shown when there are entries that need reassignment */}
          {totalEntries > 0 && (
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1 w-fit border">
              {(["bulk", "individual"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  data-testid={`tab-reassign-${m}`}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                    mode === m
                      ? "bg-background text-foreground shadow-sm border border-border/50"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {m === "bulk"
                    ? <Users className="h-4 w-4" />
                    : <LayoutList className="h-4 w-4" />
                  }
                  {m === "bulk" ? "Bulk Assign" : "Assign Individually"}
                </button>
              ))}
            </div>
          )}

          {/* ── Bulk mode: per-BG sections ──────────────────── */}
          {totalEntries > 0 && mode === "bulk" && (
            <BulkAssignments
              bgList={bgList}
              entriesByBg={entriesByBg}
              availablePlanners={availablePlanners}
              bulkAssignees={bulkAssignees}
              applyToBg={applyToBg}
            />
          )}
          {/* ── Individual mode: entries grouped by BG ──────── */}
          {totalEntries > 0 && mode === "individual" && (
            <IndividualAssignments
              bgList={bgList}
              entriesByBg={entriesByBg}
              availablePlanners={availablePlanners}
              individual={individual}
              setIndividual={setIndividual}
            />
          )}

          {/* No planners warning */}
          {noPlanners && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">
                No active Network Planners are available. Cancel and add a planner first, or update assignments manually later.
              </p>
            </div>
          )}

          {/* Per-BG warning when some BGs have no planners */}
          {!noPlanners && bgsWithNoPlanners.length > 0 && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">
                No active Network Planners available for: <strong>{bgsWithNoPlanners.join(", ")}</strong>. Cancel and add planners for those BGs first.
              </p>
            </div>
          )}
        </div>

        {/* ── Footer ────────────────────────────────────────── */}
        <div className="shrink-0 border-t bg-muted/30 px-6 py-4 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            data-testid="button-reassign-cancel"
            className="min-w-[100px]"
          >
            Cancel
          </Button>

          <div className="flex items-center gap-3">
            {!noPlanners && !allAssigned && (
              <span className="text-xs text-muted-foreground">
                {totalEntries - assignedCount} remaining
              </span>
            )}
            <Button
              onClick={handleConfirm}
              disabled={!allAssigned || isPending || noPlanners || bgsWithNoPlanners.length > 0}
              data-testid="button-reassign-confirm"
              className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90 min-w-[180px]"
            >
              {(() => {
                if (isPending) return "Reassigning…";
                if (totalEntries === 0) return "Confirm (No Reassignment Needed)";
                return `Confirm & Reassign (${totalEntries})`;
              })()}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}