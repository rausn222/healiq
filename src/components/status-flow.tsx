import { getLifecycleFlagClasses } from "@/controllers/useLifecycleData";
import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { STATUS_FLOW } from "@shared/schema";
import { Check, Circle } from "lucide-react";

interface StatusFlowProps {
  currentStatus: string | null;
  colorFlag?: string | null;
  lifecycleData?: any;
}

export function StatusFlow({ currentStatus, colorFlag, lifecycleData }: Readonly<StatusFlowProps>) {
  const currentIndex = STATUS_FLOW.indexOf(currentStatus as any);
  const { pricingSummary } = useNetworkEntryForm();

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-gradient-to-r from-blue-50/40 via-cyan-50/40 to-teal-50/40 p-4 sm:p-6 mb-6" data-testid="status-flow-container">
      <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 mb-4 sm:mb-6 uppercase tracking-widest">Status Progress</p>
      <div className="relative w-full overflow-x-auto">
        {/* Connecting line background */}
        <div className="relative min-w-[600px] sm:min-w-0">
          <div className="absolute top-5 left-0 w-full h-1 bg-slate-300" />
          <div
            className="absolute top-5 left-0 h-1 bg-gradient-to-r from-[#0d8ecf] to-[#0d8ecf] transition-all duration-300"
            style={{
              width: currentIndex >= STATUS_FLOW.length - 1
                ? "100%"
                : `${((currentIndex + 1) / STATUS_FLOW.length) * 100}%`
            }}
          />

          {/* Status items */}
          <div className="flex items-start justify-between relative z-10 overflow-visible">
            {STATUS_FLOW.map((status, idx) => {
              const isCompleted = currentIndex > idx;
              const isCurrent = currentIndex === idx;
              const isPricingUpdated = status === "Pricing Updated";
              const isPricingCompleted = pricingSummary?.data?.status === "Completely Updated";
              const showAmber = isPricingUpdated && !isPricingCompleted;

              let stepClasses =
                "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 transition-all duration-300 bg-white";
              if (isCompleted) {
                stepClasses +=
                  " bg-gradient-to-br from-[#0d8ecf] to-[#0a6fa3] border-[#0d8ecf] text-white shadow-md";
              } else if (isCurrent) {
                stepClasses +=
                  " bg-white border-[#0d8ecf] text-[#0d8ecf] ring-5 ring-[#0d8ecf]/30 shadow-lg";
              } else {
                stepClasses +=
                  " bg-slate-100 border-slate-300 text-slate-400";
              }
              if (showAmber) {
                stepClasses =
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 transition-all duration-300 " +
                  "bg-amber-100 border-amber-400 text-amber-600 shadow-sm";
              };

              let labelClasses = "text-[11px] leading-snug text-center w-20";

              if (isCurrent) {
                labelClasses += " font-bold text-[#0d8ecf]";
              } else if (isCompleted) {
                labelClasses += " font-semibold text-slate-700";
              } else {
                labelClasses += " font-normal text-slate-500";
              }

              let stepIcon;
              
              if (isCompleted && !showAmber) {
                stepIcon = <Check className="h-5 w-5 font-bold" />;
              } else if (showAmber) {
                stepIcon = (
                  <Circle className="h-4 w-4 text-amber-500 fill-amber-500" />
                );
              } else {
                stepIcon = (
                  <Circle
                    className={`h-3 w-3 ${isCurrent ? "fill-current" : ""}`}
                  />
                );
              }

              return (
                <div key={status} className="flex flex-col items-center">
                  <div className="relative mb-3">
                    <div
                      className={stepClasses}
                      data-testid={`status-step-${idx}`}
                    >
                      {stepIcon}

                    </div>
                    {isCurrent && colorFlag && (
                      <span
                        className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${getLifecycleFlagClasses(colorFlag)}`}
                        data-testid="status-flow-flag"
                      />
                    )}
                  </div>
                  <span
                    className={`${labelClasses} ${showAmber ? "text-amber-500": ""}`}
                    data-testid={`status-label-${idx}`}
                  >
                    {status}
                  </span>
                  {status === "Stock Movement Initiated" && (() => {
                    const stockMovementEntry = lifecycleData?.data?.lifecycle?.find(
                      (item: any) => item.to_status === "Stock Movement Initiated"
                    );
                    const percentage = stockMovementEntry?.stockmovement_percentage;
                    return percentage !== null && percentage !== undefined ? (
                      <span className="text-[10px] font-semibold text-[#0d8ecf] mt-1">
                        {Math.round(percentage)}%
                      </span>
                    ) : null;
                  })()}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
