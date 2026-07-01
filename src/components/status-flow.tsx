import { getLifecycleFlagClasses } from "@/controllers/useLifecycleData";
import { STATUS_FLOW } from "@/lib/constants";
import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { getLabelClasses, getPricingStepTooltip, getStepClasses, getStepIcon, getStepState } from "@/helpers/status-flow/status-flow-helper";

interface StatusFlowProps {
  currentStatus: string | null;
  colorFlag?: string | null;
  lifecycleData?: any;
  isInactive?: boolean;
}

export function StatusFlow({ currentStatus, colorFlag, lifecycleData, isInactive = false }: Readonly<StatusFlowProps>) {
  const currentIndex = STATUS_FLOW.indexOf(currentStatus as any);
  const { pricingSummary } = useNetworkEntryForm();

  return (
    <div className={`w-full rounded-xl border p-4 sm:p-6 mb-6 ${isInactive ? "border-slate-300 bg-slate-100/80" : "border-slate-200 bg-gradient-to-r from-blue-50/40 via-cyan-50/40 to-teal-50/40"}`} data-testid="status-flow-container">
      <p className={`text-[10px] sm:text-[11px] font-bold mb-4 sm:mb-6 uppercase tracking-widest ${isInactive ? "text-slate-500" : "text-slate-600"}`}>Status Progress</p>
      <div className="relative w-full overflow-x-auto">
        {/* Connecting line background */}
        <div className="relative min-w-[600px] sm:min-w-0">
          <div className={`absolute top-5 left-0 w-full h-1 ${isInactive ? "bg-slate-400" : "bg-slate-300"}`} />
          <div
            className={`absolute top-5 left-0 h-1 transition-all duration-300 ${isInactive ? "bg-slate-500" : "bg-gradient-to-r from-[#0d8ecf] to-[#0d8ecf]"}`}
            style={{
              width: currentIndex >= STATUS_FLOW.length - 1
                ? "100%"
                : `${((currentIndex + 1) / STATUS_FLOW.length) * 100}%`
            }}
          />

          {/* Status items */}
          <div className="flex items-start justify-between relative z-10 overflow-visible">
            {STATUS_FLOW.map((status, idx) => {
              const { isCompleted, isCurrent, showAmber } = getStepState({
                status,
                idx,
                currentIndex,
                pricingStatus: pricingSummary?.data?.status,
              });

              const stepClasses = getStepClasses({ isCompleted, isCurrent, showAmber, isInactive });
              const labelClasses = getLabelClasses({ isCompleted, isCurrent, showAmber, isInactive });
              const stepIcon = getStepIcon({ isCompleted, isCurrent, showAmber, isInactive });
              const pricingStepTooltip = status === "Pricing Updated" ? getPricingStepTooltip(pricingSummary?.data?.status) : undefined;

              return (
                <div key={status} className="flex flex-col items-center">
                  <div className="relative mb-3">
                    <div
                      className={stepClasses}
                      data-testid={`status-step-${idx}`}
                      title={pricingStepTooltip}
                    >
                      {stepIcon}

                    </div>
                    {isCurrent && colorFlag && !isInactive && (
                      <span
                        className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${getLifecycleFlagClasses(colorFlag)}`}
                        data-testid="status-flow-flag"
                      />
                    )}
                  </div>
                  <span
                    className={labelClasses}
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
                      <span className={`text-[10px] font-semibold mt-1 ${isInactive ? "text-slate-500" : "text-[#0d8ecf]"}`}>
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
