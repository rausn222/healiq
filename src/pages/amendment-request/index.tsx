import {FC, useCallback, useMemo, useState} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {IAmendmentRequestPopupProps, type TTypeOptionKey, IGeoExtensionProps} from "@/../shared/types/amendment-request";
import CbuInfo from "@/pages/amendment-request/cbu-info";
import StepIndicator from "@/pages/amendment-request/step-indication";
import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import { AMENDMENT_STEPS } from "@/constants/amendment-request";
import {useGeoExtensionAmendment} from "@/controllers/useGeoExtensionAmendment";
import clsx from "clsx";

const AmendmentRequestPopup: FC<IAmendmentRequestPopupProps> = ({ 
    open, onOpenChange, cbuInfo, 
    clusters, selectedGeo, selectedDepotKeys 
}) => {
    const amendmentStepsLen = AMENDMENT_STEPS.length;
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [selectType, setSelectType] = useState<TTypeOptionKey | null>(null);


    const geoExtensionAmendment: IGeoExtensionProps = useGeoExtensionAmendment({clusters, selectedGeo, selectedDepotKeys});



    // Handler for the forward navigation of the steps
    const handleForward = useCallback(() => {
        if (currentStep < amendmentStepsLen) {
        setCurrentStep((prev) => prev + 1);
        }
    }, [currentStep, amendmentStepsLen]);

    // Handler for the backward navigation of the steps
    const handleBackward = useCallback(() => {
        if (currentStep > 1) {
        setCurrentStep((prev) => prev - 1);
        }
    }, [currentStep]);





    // To render the current step component based on the currentStep state
    const CurrentComponent = useMemo(()=>{
        const currentStepObj = AMENDMENT_STEPS.find((step)=>step.id === currentStep);
        return currentStepObj?.component ?? null;
    }, [currentStep])



    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                aria-describedby={undefined}
                className="fixed left-1/2 top-1/2 z-50 grid w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 sm:rounded-lg"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="font-semibold tracking-tight flex items-center gap-2 text-base">
                        <TriangleAlert className="h-4 w-4 text-amber-500 shrink-0"/>
                        <span>Raise Amendment Request</span>
                        <span className="ml-auto text-sm font-normal text-muted-foreground">Select Type</span>
                    </DialogTitle>
                </DialogHeader>
                
                <CbuInfo 
                    cbuCode={cbuInfo?.cbuCode ?? null}
                    materialDescription={cbuInfo?.materialDescription ?? null}
                    brand={cbuInfo?.brand ?? null}
                />
                <StepIndicator steps={AMENDMENT_STEPS} currentStep={currentStep} />
                {CurrentComponent && (
                    <CurrentComponent 
                        {...(currentStep === 1) && {
                            selectType,
                            selectTypeHandler: (type: TTypeOptionKey) => setSelectType((prev) => (prev === type ? null : type))
                        }}
                        {...(currentStep === 2) && {
                            selectType, 
                            geoExtensionAmendment,
                        }}
                        {...(currentStep === 3) && {
                            selectType, 
                            geoExtensionAmendment,
                        }}
                    />
                )}
                <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 pt-1 border-t">
                    {(currentStep > 1) && (
                        <button 
                            type="button"
                            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border min-h-9 px-4 py-2 gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            onClick={handleBackward}
                        >
                            <ChevronLeft className="h-4 w-4"/>
                            Back
                        </button>
                    )}
                    <button 
                        type="button"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border min-h-9 px-4 py-2 gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        onClick={()=>onOpenChange(false)}
                    >Cancel</button>
                    <button 
                        type="button"
                        className={clsx(
                            "flex items-center justify-center rounded-md text-sm font-medium text-primary-foreground border border-primary-border h-9 px-4 gap-1 disabled:pointer-events-none disabled:opacity-50",
                            currentStep === 3 ? "bg-amber-600" : "bg-primary"
                        )}
                        onClick={handleForward}
                    >
                        Continue 
                        <ChevronRight className="h-4 w-4"/>
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default AmendmentRequestPopup;