import { Check, Circle } from "lucide-react";

export function getStepState({
  status,
  idx,
  currentIndex,
  pricingStatus,
}: {
  status: string;
  idx: number;
  currentIndex: number;
  pricingStatus?: string;
}) {
  const isPricingStep = status === "Pricing Updated";
  const isPricingCompleted = pricingStatus === "Completely Updated";

  const isForcedCompleted = isPricingStep && isPricingCompleted;

  return {
    isCompleted: currentIndex > idx || isForcedCompleted,
    isCurrent: currentIndex === idx && !isForcedCompleted,
    showAmber: isPricingStep && !isPricingCompleted && currentIndex >= idx,
  };
}

export function getStepClasses({
  isCompleted,
  isCurrent,
  showAmber,
  isInactive,
}: any) {
  if (isInactive) {
    if (showAmber) {
      return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 transition-all duration-300 bg-slate-200 border-slate-400 text-slate-600 shadow-sm";
    }

    if (isCompleted) {
      return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-slate-500 border-slate-500 text-white shadow-md";
    }

    if (isCurrent) {
      return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-white border-slate-500 text-slate-600 ring-5 ring-slate-300 shadow-lg";
    }

    return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-slate-100 border-slate-300 text-slate-400";
  }

  if (showAmber) {
    return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 transition-all duration-300 bg-amber-100 border-amber-400 text-amber-600 shadow-sm";
  }

  if (isCompleted) {
    return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-gradient-to-br from-[#0d8ecf] to-[#0a6fa3] border-[#0d8ecf] text-white shadow-md";
  }

  if (isCurrent) {
    return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-white border-[#0d8ecf] text-[#0d8ecf] ring-5 ring-[#0d8ecf]/30 shadow-lg";
  }

  return "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 bg-slate-100 border-slate-300 text-slate-400";
}

export function getLabelClasses({ isCompleted, isCurrent, showAmber, isInactive }: any) {
  if (isInactive) {
    if (isCurrent) return "text-[11px] font-bold text-slate-700 text-center w-20";
    if (isCompleted) return "text-[11px] font-semibold text-slate-600 text-center w-20";
    return "text-[11px] text-slate-500 text-center w-20";
  }

  if (showAmber) return "text-[11px] text-amber-500 text-center w-20";

  if (isCurrent)
    return "text-[11px] font-bold text-[#0d8ecf] text-center w-20";

  if (isCompleted)
    return "text-[11px] font-semibold text-slate-700 text-center w-20";

  return "text-[11px] text-slate-500 text-center w-20";
}

export function getPricingStepTooltip(pricingStatus?: string) {
  return pricingStatus;
}

export function getStepIcon({ isCompleted, isCurrent, showAmber, isInactive }: any) {
  if (isInactive) {
    if (showAmber) {
      return <Circle className="h-4 w-4 text-slate-500 fill-slate-500" />;
    }

    if (isCompleted) {
      return <Check className="h-5 w-5 text-white" />;
    }

    return (
      <Circle className={`h-3 w-3 ${isCurrent ? "fill-current text-slate-600" : "text-slate-500"}`} />
    );
  }

  if (showAmber) {
    return (
      <Circle className="h-4 w-4 text-amber-500 fill-amber-500" />
    );
  }

  if (isCompleted) {
    return <Check className="h-5 w-5 font-bold" />;
  }

  return (
    <Circle className={`h-3 w-3 ${isCurrent ? "fill-current" : ""}`} />
  );
}