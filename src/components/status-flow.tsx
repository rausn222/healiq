import { STATUS_FLOW } from "@shared/schema";
import { Check, Circle } from "lucide-react";
import { getLifecycleFlagClasses } from "@/controllers/useLifecycleData";

interface StatusFlowProps {
  currentStatus: string | null;
  colorFlag?: string | null;
}

export function StatusFlow({ currentStatus, colorFlag }: StatusFlowProps) {
  const currentIndex = STATUS_FLOW.indexOf(currentStatus as any);

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-gradient-to-r from-blue-50/40 via-cyan-50/40 to-teal-50/40 p-6 mb-6" data-testid="status-flow-container">
      <p className="text-[11px] font-bold text-slate-600 mb-6 uppercase tracking-widest">Status Progress</p>
      <div className="relative w-full">
        {/* Connecting line background */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-slate-300" />
        <div
          className="absolute top-5 left-0 h-1 bg-gradient-to-r from-[#0d8ecf] to-[#0d8ecf] transition-all duration-300"
          style={{
            width: currentIndex >= STATUS_FLOW.length - 1
              ? "100%"
              : `${((currentIndex + 1) / STATUS_FLOW.length) * 100}%`
          }}
        />

        {/* Status items */}
        <div className="flex items-start justify-between relative z-10">
          {STATUS_FLOW.map((status, idx) => {
            const isCompleted = currentIndex > idx;
            const isCurrent = currentIndex === idx;

            return (
              <div key={status} className="flex flex-col items-center">
                <div className="relative mb-3">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 transition-all duration-300 bg-white ${isCompleted
                        ? "bg-gradient-to-br from-[#0d8ecf] to-[#0a6fa3] border-[#0d8ecf] text-white shadow-md"
                        : isCurrent
                          ? "bg-white border-[#0d8ecf] text-[#0d8ecf] ring-4 ring-[#0d8ecf]/30 shadow-lg"
                          : "bg-slate-100 border-slate-300 text-slate-400"
                      }`}
                    data-testid={`status-step-${idx}`}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5 font-bold" />
                    ) : (
                      <Circle className={`h-3 w-3 ${isCurrent ? "fill-current" : ""}`} />
                    )}
                  </div>
                  {isCurrent && colorFlag && (
                    <span
                      className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${getLifecycleFlagClasses(colorFlag)}`}
                      data-testid="status-flow-flag"
                    />
                  )}
                </div>
                <span
                  className={`text-[11px] leading-snug text-center w-20 ${isCurrent
                      ? "font-bold text-[#0d8ecf]"
                      : isCompleted
                        ? "font-semibold text-slate-700"
                        : "font-normal text-slate-500"
                    }`}
                  data-testid={`status-label-${idx}`}
                >
                  {status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
