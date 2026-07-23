import { FC, ReactNode } from "react";
import { IStepIndicatorProps } from "@/../shared/types/amendment-request";
import { Check } from "lucide-react";
import clsx from "clsx";

type StepIndicatorProps = IStepIndicatorProps & {
    completedStep?: number;
};

const StepIndicator: FC<StepIndicatorProps> = ({
    steps = [],
    currentStep,
    completedStep = 0,
}) => {
    return (
        <div className="w-full">
            <div className="flex w-full items-start">
                {(steps ?? []).map((step, index) => {
                    const isCompleted =
                        step.id < currentStep || step.id <= completedStep;
                    const isActive = !isCompleted && step.id === currentStep;
                    const isLast = index === steps.length - 1;

                    const circleClass = clsx(
                        "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        isCompleted && "bg-emerald-500 text-white",
                        isActive && "bg-white text-sky-600 ring-2 ring-sky-300",
                        !isCompleted &&
                            !isActive &&
                            "border border-slate-200 bg-white text-slate-400"
                    );

                    let innerElement: ReactNode;

                    if (isCompleted) {
                        innerElement = <Check className="h-4 w-4" />;
                    } else if (isActive) {
                        innerElement = (
                            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                        );
                    } else {
                        innerElement = (
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        );
                    }

                    let labelClass = "text-muted-foreground";

                    if (isCompleted) {
                        labelClass = "font-medium text-emerald-600";
                    } else if (isActive) {
                        labelClass = "font-medium text-foreground";
                    }

                    return (
                        <div
                            key={step.id}
                            className="relative flex flex-1 flex-col items-center"
                        >
                            {!isLast && (
                                <div
                                    className={clsx(
                                        "absolute left-1/2 top-4 h-0.5 w-full -translate-y-1/2",
                                        isCompleted
                                            ? "bg-emerald-500"
                                            : "bg-slate-200"
                                    )}
                                />
                            )}

                            <div className={circleClass}>{innerElement}</div>

                            <span
                                className={clsx(
                                    "mt-2 text-center text-xs break-words",
                                    labelClass
                                )}
                            >
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StepIndicator;