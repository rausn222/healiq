import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  Users,
  CheckCircle2,
  CircleDot,
  LayoutList,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { type PortalUser } from "../lib/users-data";

/* ── Types ─────────────────────────────────────────────────────── */

export const REASSIGN_TRIGGER = {
  roleChange: "role-change",
  bgChange: "bg-change",
  deactivation: "deactivation",
} as const;

export type ReassignTrigger = (typeof REASSIGN_TRIGGER)[keyof typeof REASSIGN_TRIGGER];

export interface ReassignmentDialogProps {
  open: boolean;
  /** Cancel — closes dialog WITHOUT applying the pending user change */
  onCancel: () => void;
  /** Confirm with the map of entryId → new assignee name */
  onConfirm: (assignments: Record<string, string>) => void;
  affectedEntries: any;
  availablePlanners: PortalUser[];
  trigger: ReassignTrigger;
  userName: string;
  isPending?: boolean;
}

/* ── Status colours ─────────────────────────────────────────────── */

export const STATUS_META: Record<string, { bg: string; text: string; dot: string }> = {
  Draft: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  Active: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  "Pricing Updated": { bg: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-500" },
  "Production Started": { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500" },
  "FTR Approved": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  "Stock Movement Initiated": { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
};

export function StatusPill({ status }: Readonly<{ status: string | null }>) {
  const m = STATUS_META[status ?? ""] ?? { bg: "bg-slate-100", text: "text-slate-500", dot: "bg-slate-400" };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", m.bg, m.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", m.dot)} />
      {status ?? "Unknown"}
    </span>
  );
}

/* ── Trigger banner ─────────────────────────────────────────────── */

function triggerLabel(trigger: ReassignTrigger): string {
  switch (trigger) {
    case REASSIGN_TRIGGER.roleChange: return "Role Changed";
    case REASSIGN_TRIGGER.bgChange: return "Business Group Changed";
    case REASSIGN_TRIGGER.deactivation: return "User Deactivated";
  }
}

function triggerBody(trigger: ReassignTrigger, userName: string): string {
  switch (trigger) {
    case REASSIGN_TRIGGER.roleChange:
      return `${userName} is no longer a Network Planner. The networks below are still assigned to them and need a new owner before the change is saved.`;
    case REASSIGN_TRIGGER.bgChange:
      return `${userName}'s Business Group has changed. The networks below belong to the previous BG and still show them as assignee.`;
    case REASSIGN_TRIGGER.deactivation:
      return `${userName} is being deactivated. Please reassign the networks below to an active Network Planner before proceeding.`;
  }
}

/* ── Planner Select ─────────────────────────────────────────────── */

function PlannerSelect({
  value,
  onChange,
  planners,
  businessGroup,
  placeholder = "Select planner…",
  testId,
  size = "default",
}: Readonly<{
  value: string;
  onChange: (v: string) => void;
  planners: PortalUser[];
  businessGroup?: string;
  placeholder?: string;
  testId?: string;
  size?: "default" | "sm";
}>) {
  const filteredPlanners = useMemo(() => {
    if (!businessGroup) return planners;

    return planners.filter(p =>
      p.departments?.includes(businessGroup)
    );
  }, [planners, businessGroup]);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn(size === "sm" ? "h-8 text-xs" : "h-9 text-sm")}
        data-testid={testId}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {filteredPlanners.length === 0 ? (
          <div className="px-3 py-2.5 text-xs text-muted-foreground italic">No planners available in this BG</div>
        ) : (
          filteredPlanners.map((p) => (
            <SelectItem key={p.id} value={p.name} data-testid={`option-reassign-${p.id}`}>
              <div className="flex items-center gap-1.5">
                <div className="h-5 w-5 rounded-full bg-gradient-to-br from-[#1f36c7] to-[#0d8ecf] flex items-center justify-center text-white text-[9px] font-bold shrink-0">
                  {p.name.charAt(0)}
                </div>
                <span>{p.name}</span>

                {p.business_groups?.some((bg: any) => bg.bg_lead === true) ? <Crown className="h-3 w-3 text-amber-500 shrink-0" /> : null}

              </div>
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
}

/* ── Assigned avatar chip ───────────────────────────────────────── */

function AssignedChip({ name }: Readonly<{ name: string }>) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5">
      <div className="h-4 w-4 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-[8px] font-bold shrink-0">
        {name.charAt(0)}
      </div>
      <span className="text-[11px] font-medium text-emerald-700 max-w-[100px] truncate">{name}</span>
      <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
    </div>
  );
}

/* ── Main dialog ────────────────────────────────────────────────── */

/* ── BG section header ──────────────────────────────────────── */

function BgHeader({ bg, count }: Readonly<{ bg: string; count: number }>) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-[#1f36c7] shrink-0" />
        <span className="text-sm font-bold text-[#1f36c7]">{bg}</span>
        <span className="text-xs text-muted-foreground">
          ({count} {count === 1 ? "entry" : "entries"})
        </span>
      </div>
    </div>
  );
}

export function ReassignmentDialog({
  open,
  onCancel,
  onConfirm,
  affectedEntries,
  availablePlanners,
  trigger,
  userName,
  isPending,
}: Readonly<ReassignmentDialogProps>) {
  const [mode, setMode] = useState<"bulk" | "individual">("individual");
  // Per-BG bulk assignees: { [businessGroup]: plannerName }
  const [bulkAssignees, setBulkAssignees] = useState<Record<string, string>>({});
  const [individual, setIndividual] = useState<Record<string, string>>({});

  // Group entries by business_group
  const entriesByBg = useMemo(() => {
    const groups: Record<string, any[]> = {};
    const entries: any[] = Array.isArray(affectedEntries) ? affectedEntries : [...affectedEntries];
    entries.forEach((e: any) => {
      const bg = e.business_group || "Unknown BG";
      if (!groups[bg]) groups[bg] = [];
      groups[bg].push(e);
    });
    return groups;
  }, [affectedEntries]);

  const bgList = useMemo(() => Object.keys(entriesByBg).sort((a, b) => a.localeCompare(b)), [entriesByBg]);

  const totalEntries: number = useMemo(() => {
    const entries: any[] = Array.isArray(affectedEntries) ? affectedEntries : [...affectedEntries];
    return entries.length;
  }, [affectedEntries]);

  const assignedCount = useMemo(() => {
    const entries: any[] = Array.isArray(affectedEntries) ? affectedEntries : [...affectedEntries];
    if (mode === "bulk") {
      return entries.filter((e: any) => !!bulkAssignees[e.business_group || "Unknown BG"]).length;
    }
    return entries.filter((e: any) => !!individual[e.cbu_id]).length;
  }, [mode, bulkAssignees, individual, affectedEntries]);

  const allAssigned = assignedCount === totalEntries;

  const handleConfirm = () => {
    const assignments: Record<string, string> = {};
    const entries: any[] = Array.isArray(affectedEntries) ? affectedEntries : [...affectedEntries];
    entries.forEach((e: any) => {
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

  // Check if any BG has zero available planners
  const bgsWithNoPlanners = bgList.filter(
    (bg) => availablePlanners.filter((p) => p.departments?.includes(bg)).length === 0
  );
  const noPlanners = availablePlanners.length === 0;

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

          {/* Progress pill */}
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${totalEntries ? (assignedCount / totalEntries) * 100 : 0}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-white shrink-0">
              {assignedCount} / {totalEntries} reassigned
            </span>
          </div>
        </div>

        {/* ── Body ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 min-h-0">

          {/* Mode toggle */}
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

          {/* ── Bulk mode: per-BG sections ──────────────────── */}
          {mode === "bulk" && (
            <div className="space-y-4">
              {bgList.map((bg) => {
                const bgEntries = entriesByBg[bg];
                const bgPlanners = availablePlanners.filter((p) => p.departments?.includes(bg));
                return (
                  <div key={bg} className="rounded-xl border overflow-hidden">
                    {/* BG header */}
                    <BgHeader bg={bg} count={bgEntries.length} />

                    {/* Planner selector for this BG */}
                    <div className="px-4 py-3 border-b bg-card space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs font-semibold text-muted-foreground">
                          Reassign all {bg} entries to
                        </span>
                      </div>
                      <PlannerSelect
                        value={bulkAssignees[bg] || ""}
                        onChange={(v) => applyToBg(bg, v)}
                        planners={availablePlanners}
                        businessGroup={bg}
                        placeholder={`Choose a planner for ${bg}…`}
                        testId={`select-bulk-assignee-${bg}`}
                      />
                      {bgPlanners.length === 0 && (
                        <p className="text-xs text-destructive pt-0.5">
                          No active Network Planners in this BG
                        </p>
                      )}
                    </div>

                    {/* Entry preview */}
                    <div className="divide-y overflow-y-auto" style={{ maxHeight: "200px" }}>
                      {bgEntries.map((entry: any, i: number) => (
                        <div
                          key={entry.cbu_id}
                          className={cn("flex items-center gap-4 px-4 py-2.5", i % 2 === 0 ? "bg-background" : "bg-muted/20")}
                          data-testid={`row-reassign-entry-${entry.cbu_id}`}
                        >
                          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 border flex items-center justify-center shrink-0">
                            <CircleDot className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                          <span className="text-sm font-semibold font-mono flex-1">{entry.cbu_code}</span>
                          {bulkAssignees[bg]
                            ? <AssignedChip name={bulkAssignees[bg]} />
                            : <span className="text-xs text-muted-foreground italic">Unassigned</span>
                          }
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Individual mode: entries grouped by BG ──────── */}
          {mode === "individual" && (
            <div className="space-y-4">
              {bgList.map((bg) => {
                const bgEntries = entriesByBg[bg];
                return (
                  <div key={bg} className="rounded-xl border overflow-hidden">
                    {/* BG header row */}
                    <div className="grid grid-cols-[auto_1fr_auto_200px] gap-0 px-4 py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                      <div />
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-[#1f36c7] shrink-0" />
                        <span className="text-sm font-bold text-[#1f36c7]">{bg}</span>
                        <span className="text-xs text-muted-foreground">
                          ({bgEntries.length})
                        </span>
                      </div>
                      <div />
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Assign To
                      </span>
                    </div>

                    {/* Entries for this BG */}
                    <div className="divide-y overflow-y-auto" style={{ maxHeight: "360px" }}>
                      {bgEntries.map((entry: any, i: number) => (
                        <div
                          key={entry.cbu_id}
                          className={cn(
                            "grid grid-cols-[auto_1fr_auto_200px] gap-3 items-center px-4 py-3",
                            i % 2 === 0 ? "bg-background" : "bg-muted/20"
                          )}
                          data-testid={`row-reassign-entry-${entry.cbu_id}`}
                        >
                          {/* Row number within BG group */}
                          <div className="h-6 w-6 rounded-md bg-muted border text-[11px] font-bold text-muted-foreground flex items-center justify-center shrink-0">
                            {i + 1}
                          </div>

                          {/* Entry info */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold font-mono">{entry.cbu_code}</span>
                            </div>
                          </div>

                          {/* Checkmark */}
                          <div className="w-5 flex justify-center shrink-0">
                            {individual[entry.cbu_id]
                              ? <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              : <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                            }
                          </div>

                          {/* Planner picker filtered to this entry's BG */}
                          <PlannerSelect
                            value={individual[entry.cbu_id] ?? ""}
                            onChange={(v) => setIndividual((p) => ({ ...p, [entry.cbu_id]: v }))}
                            planners={availablePlanners}
                            testId={`select-assignee-${entry.id}`}
                            size="sm"
                            businessGroup={entry.business_group}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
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
              {isPending
                ? "Reassigning…"
                : `Confirm & Reassign (${totalEntries})`
              }
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}