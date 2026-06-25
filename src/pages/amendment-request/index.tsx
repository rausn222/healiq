import {FC, useMemo, useState} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { TitleCell } from "@/components/Tooltips";
import {TriangleAlert, ChevronRight, ChevronLeft} from "lucide-react";
import {IAmendmentRequestPopupProps, type TTypeOptionKey} from "@/../shared/types/amendment-request";
import {AMENDMENT_STEPS} from "@/constants/amendment-request";
import StepIndicator from "./StepIndicator";



const AmendmentRequestPopup: FC<IAmendmentRequestPopupProps> = ({
    open, onOpenChange, cbuInfo, 
    clusters, selectedGeo, selectedDepotKeys
}) => {
    const amendmentStepsLen = AMENDMENT_STEPS.length;
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [selectType, setSelectType] = useState<TTypeOptionKey | null>(null);

    const CurrentComponent = useMemo(()=>{
        const currentStepObj = AMENDMENT_STEPS.find((step)=>step.id === currentStep);
        return currentStepObj?.component ?? null;
    }, [currentStep])

    const handleForward = () => {
        if(currentStep < amendmentStepsLen){
            setCurrentStep((prev) => prev + 1);
        }
    }

    const handleBackward = () => {
        if(currentStep > 1){
            setCurrentStep((prev) => prev - 1);
        }
    }


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="fixed left-1/2 top-1/2 z-50 grid w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 sm:rounded-lg"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="font-semibold tracking-tight flex items-center gap-2 text-base">
                        <TriangleAlert className="h-4 w-4 text-amber-500 shrink-0"/>
                        <span>Raise Amendment Request</span>
                        <span className="ml-auto text-sm font-normal text-muted-foreground">Select Type</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="bg-muted/40 rounded-lg px-4 py-2.5 flex flex-wrap gap-3 text-sm border">
                    <span>
                        <span className="text-muted-foreground text-xs mr-2">CBU</span>
                        <span className="font-mono font-semibold">{cbuInfo?.cbuCode ?? ""}</span>
                    </span>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="text-muted-foreground truncate max-w-[280px]">
                        <TitleCell title={cbuInfo?.materialDescription ?? ""} />
                    </span>
                    <span className="text-muted-foreground/40">·</span>
                    <div className="whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate border [border-color:var(--badge-outline)] shadow-xs text-xs h-5">
                        {cbuInfo?.brand ?? ""}
                    </div>
                </div>

                <StepIndicator steps={AMENDMENT_STEPS} currentStep={currentStep}/>

                {CurrentComponent && (
                    <CurrentComponent 
                        {...(currentStep === 1 && {
                            selectType: selectType,
                            selectTypeHandler: (type:TTypeOptionKey)=>setSelectType((prev)=> prev === type ? null: type)
                        })}
                        {...(currentStep === 2 && {
                            selectType: selectType,
                            clusters: clusters,
                            selectedGeo: selectedGeo,
                            selectedDepotKeys: selectedDepotKeys
                        })}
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
                        className="flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground border border-primary-border h-9 px-4 gap-1 disabled:pointer-events-none disabled:opacity-50"
                        onClick={handleForward}
                        {...(currentStep === 1 && selectType === null) && {
                            disabled: true
                        }}
                    >
                        Continue 
                        <ChevronRight className="h-4 w-4"/>
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default AmendmentRequestPopup;
