import { cn } from "@/lib/utils";
import { CcrExecutionType, MappingStatus, PricingStatus } from "@shared/types/ccr";
import { CheckCircle2, Cpu, User, Wrench } from "lucide-react";

/* ── Execution type badge ─────────────────────────────────────────── */

const EXECUTION_STYLES: Record<CcrExecutionType, { cls: string; label: string }> = {
  Auto: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Auto CCR" },
  "Semi-Auto": { cls: "bg-blue-50 text-blue-700 border-blue-200", label: "Semi-Auto" },
  Manual: { cls: "bg-violet-50 text-violet-700 border-violet-200", label: "Manual" },
};

const ExecutionIcon = ({ type }: { type: CcrExecutionType }) => {
  if (type === "Auto") return <Cpu className="h-3 w-3 shrink-0" />;
  if (type === "Semi-Auto") return <User className="h-3 w-3 shrink-0" />;
  return <Wrench className="h-3 w-3 shrink-0" />;
};

export function ExecutionTypeBadge({ type }: Readonly<{ type: CcrExecutionType }>) {
  const { cls, label } = EXECUTION_STYLES[type];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold", cls)}>
      <ExecutionIcon type={type} />
      {label}
    </span>
  );
}

/* ── Mapping status badge ─────────────────────────────────────────── */

const MAPPING_STYLES: Record<MappingStatus, string> = {
  Mapped: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Non-Mapped": "bg-slate-100 text-slate-600 border-slate-200",
  Inactive: "bg-amber-50 text-amber-700 border-amber-200",
  "Stock Base Delisted": "bg-orange-50 text-orange-700 border-orange-200",
  Delisted: "bg-red-50 text-red-700 border-red-200",
};

export function MappingStatusBadge({ status }: Readonly<{ status: MappingStatus }>) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold", MAPPING_STYLES[status])}>
      {status === "Mapped" && <CheckCircle2 className="h-3 w-3 shrink-0" />}
      {status}
    </span>
  );
}

/* ── Pricing status badge ─────────────────────────────────────────── */

const PRICING_STYLES: Record<PricingStatus, string> = {
  Available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Partially Available": "bg-amber-50 text-amber-700 border-amber-200",
  "Not Available": "bg-red-50 text-red-700 border-red-200",
};

export function PricingStatusBadge({ status }: Readonly<{ status: PricingStatus }>) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold", PRICING_STYLES[status])}>
      {status}
    </span>
  );
}

/* ── SLA breached chip ────────────────────────────────────────────── */

export function SlaBadge({ breached, agingDays }: Readonly<{ breached: boolean; agingDays: number }>) {
  if (!breached) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-800">
      SLA +{agingDays}d
    </span>
  );
}

/* ── Customer type chip ───────────────────────────────────────────── */

export function CustomerTypeBadge({
  coverage,
  behavior,
}: Readonly<{ coverage: string; behavior: string }>) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        coverage === "National"
          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
          : "bg-cyan-50 text-cyan-700 border-cyan-200"
      )}>
        {coverage}
      </span>
      <span className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        behavior === "Listing"
          ? "bg-teal-50 text-teal-700 border-teal-200"
          : "bg-slate-100 text-slate-600 border-slate-200"
      )}>
        {behavior}
      </span>
    </div>
  );
}
