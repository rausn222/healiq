import { cn } from "@/lib/utils";
import { TriggerColor, TriggerState } from "@shared/types/ccr";
import { TRIGGER_INTIMATION, TRIGGER_LABELS } from "@/constants/ccr";
import { AlertTriangle, Bell, BellRing } from "lucide-react";

interface TriggerBadgeProps {
  state: TriggerState;
  color: TriggerColor;
  showLabel?: boolean;
}

const COLOR_STYLES: Record<TriggerColor, string> = {
  none: "bg-slate-100 text-slate-500 border-slate-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  "blinking-red": "bg-red-100 text-red-800 border-red-300",
};

const TriggerIcon = ({ color }: { color: TriggerColor }) => {
  if (color === "blinking-red") return <BellRing className="h-3 w-3 shrink-0 animate-pulse" />;
  if (color === "red" || color === "amber") return <AlertTriangle className="h-3 w-3 shrink-0" />;
  return <Bell className="h-3 w-3 shrink-0" />;
};

export function TriggerBadge({ state, color, showLabel = true }: Readonly<TriggerBadgeProps>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        COLOR_STYLES[color]
      )}
    >
      <TriggerIcon color={color} />
      {showLabel ? TRIGGER_LABELS[state] : TRIGGER_INTIMATION[state]}
    </span>
  );
}

export function TriggerDot({ color }: { color: TriggerColor }) {
  const dotStyles: Record<TriggerColor, string> = {
    none: "bg-slate-300",
    amber: "bg-amber-400",
    red: "bg-red-500",
    "blinking-red": "bg-red-600 animate-pulse",
  };
  return (
    <span className={cn("inline-block h-2 w-2 rounded-full shrink-0", dotStyles[color])} />
  );
}
