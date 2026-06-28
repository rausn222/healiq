import {FC} from "react";
import {IStepIndicatorProps} from "@/../shared/types/amendment-request";
import {ChevronRight} from "lucide-react";
import clsx from "clsx";



const StepIndicator: FC<IStepIndicatorProps> = ({steps, currentStep}) => {
    return (
        <div className="flex items-center gap-1.5 text-xs">
            {(steps ?? []).map((step, index)=> {
                const isCompleted = step.id < currentStep;
                const isActive = step.id === currentStep;
                const isLastStep = index === steps.length - 1;

                return (
                    <span key={step.id} className="flex items-center gap-1.5">
                        {isCompleted ? (
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 bg-emerald-500 text-white">✓</span>
                        ):(
                            <span className={clsx(
                                "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                                isActive ? "bg-blue-500 text-white" : "bg-muted text-muted-foreground"
                            )}>{step.id}</span>
                        )}
                        <span className={clsx(
                            "hidden sm:inline",
                            isActive ? "font-medium text-foreground" : "text-muted-foreground"
                        )}>{step.label}</span>
                        {!isLastStep && (
                            <ChevronRight className="h-3 w-3 text-muted-foreground"/>
                        )}
                    </span>
                );
            })}
        </div>
    )
}

export default StepIndicator;
