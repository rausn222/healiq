/* ───────────────── STATUS BADGE (FIXED) ───────────────── */

import { cn } from "@/lib/utils";
import { RunStatus } from "@shared/types/integration-monitoring";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export default function RunStatusBadge({ status }: Readonly<{ status: RunStatus }>) {
  const cfg = {
    SUCCESS: {
      label: "Success",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Icon: CheckCircle2,
    },
    PARTIAL: {
      label: "Partial",
      cls: "bg-amber-50 text-amber-700 border-amber-200",
      Icon: AlertTriangle,
    },
    FAILED: {
      label: "Failed",
      cls: "bg-red-50 text-red-700 border-red-200",
      Icon: XCircle,
    },
  }[status];

  const { Icon, label, cls } = cfg;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        "px-3 py-1",
        "rounded-full",
        "text-xs font-medium leading-none",
        "border whitespace-nowrap",
        cls
      )}
      style={{ alignSelf: "flex-start" }}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {label}
    </span>
  );
}
