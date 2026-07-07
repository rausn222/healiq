import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PortalUser } from "@/lib/users-data";
import { cn } from "@/lib/utils";
import { REASSIGN_TRIGGER, ReassignTrigger, STATUS_META } from "@shared/types/reassignment-dialog";
import { CheckCircle2, Crown } from "lucide-react";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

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

export function triggerLabel(trigger: ReassignTrigger): string {
  switch (trigger) {
    case REASSIGN_TRIGGER.roleChange: return "Role Changed";
    case REASSIGN_TRIGGER.bgChange: return "Business Group Changed";
    case REASSIGN_TRIGGER.deactivation: return "User Deactivated";
  }
}

export function triggerBody(trigger: ReassignTrigger, userName: string): string {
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

export function PlannerSelect({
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
  const { data: bgData } = useQuery<any>({ queryKey: ["api", "v1", "master-data", "business-groups", "all"] });

  const filteredPlanners = useMemo(() => {
    if (!businessGroup) return planners;

    // Resolve parent BG so planners assigned to a parent BG are included
    // when the CBU's BG is a child BG.
    const bgList: any[] = bgData?.data || [];
    const bgItem = bgList.find((b: any) => b.short_description === businessGroup || b.name === businessGroup);
    const parentBgItem = bgItem?.parent_group
      ? bgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group))
      : null;
    const parentBG: string | null = parentBgItem?.short_description || null;

    return planners.filter(p => {
      if (!p.isActive) return false;
      const isSuperUser = (p.roles as any)?.some((r: any) => r.role_name === "Super User");
      if (isSuperUser) return true;
      return p.departments?.includes(businessGroup) ||
        (parentBG !== null && p.departments?.includes(parentBG));
    });
  }, [planners, businessGroup, bgData]);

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

export function AssignedChip({ name }: Readonly<{ name: string }>) {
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

/* ── BG section header ──────────────────────────────────────── */

export function BgHeader({ bg, count }: Readonly<{ bg: string; count: number }>) {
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
