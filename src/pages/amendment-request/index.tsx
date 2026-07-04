import {FC, useCallback, useMemo, useState, Fragment} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {IAmendmentRequestPopupProps, type TTypeOptionKey, IGeoExtensionProps, IChannelAmendmentProps} from "@/../shared/types/amendment-request";
import CbuInfo from "@/pages/amendment-request/cbu-info";
import StepIndicator from "@/pages/amendment-request/step-indication";
import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import { AMENDMENT_STEPS } from "@/constants/amendment-request";
import {useGeoExtensionAmendment} from "@/controllers/useGeoExtensionAmendment";
import {useChannelAmendment} from "@/controllers/useChannelAmendment";
import clsx from "clsx";

const AmendmentRequestPopup: FC<IAmendmentRequestPopupProps> = ({ 
    open, onOpenChange, cbuInfo, 
    clusters, selectedGeo, selectedDepotKeys,
    topChannels, mtSubChannels, channelMapping
}) => {
    const amendmentStepsLen = AMENDMENT_STEPS.length;
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [selectType, setSelectType] = useState<TTypeOptionKey | null>(null);


    const geoExtensionAmendment: IGeoExtensionProps = useGeoExtensionAmendment({clusters, selectedGeo, selectedDepotKeys});
    const channelAmendment: IChannelAmendmentProps = useChannelAmendment({topChannels, mtSubChannels, channelMapping});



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

    

    // Generates the action button label and icon dynamically based on the active step
    const buttonTitleSet = useMemo(()=>{
        if(currentStep === 1){
            return "Continue"
        }
        if(currentStep === 2){
            return (
                <Fragment>
                    Review Changes 
                    <ChevronRight className="h-4 w-4"/>
                </Fragment>
            )
        }
        if(currentStep === 3){
            return(
                <Fragment>
                    <TriangleAlert className="h-4 w-4"/>
                    Confirm & Submit SR
                </Fragment>
            )
        }
        return null;
    },[currentStep])


    // Generate the step namming indicator
    const namingIndicator = useMemo(()=>{
        if(currentStep === 1) return "Select Type";
        if(currentStep === 3) return "Review & Confirm";
        if(currentStep === 2){
            if(selectType === "geoExtension") return "Geo Extension";
            if(selectType === "channelAmendment") return "Channel Extension";
        }
        return "";
    },[currentStep, selectType])



    // geo extension validation
    const hasValidGeoChanges = ({
        addedGeos,
        addedDepots,
        addedGeoCount,
        addedDepotCount,
        removedGeoCount,
        removedDepotCount,
    }: typeof geoExtensionAmendment) => {
        if (addedDepotCount > 0) return true;
        if (removedGeoCount > 0) return true;
        if (removedDepotCount > 0) return true;

        return (
            addedGeoCount > 0 &&
            addedGeos?.every((geo) =>
                addedDepots?.some((item) => item.startsWith(`${geo}::`))
            )
        );
    };

    // channel extension validation
    const hasValidChannelChanges = ({
        addedChannelCount,
        removedChannelCount,
    }: typeof channelAmendment) => {
        return addedChannelCount > 0 || removedChannelCount > 0;
    };

    const hasBusinessJustification = (businessJustification?: string) => {
        return businessJustification !== "";
    };

    // Generates the action disablity dynamically based on the condition
    const isButtonDisabled = useMemo(() => {
        const isStepOneValid = currentStep === 1 && selectType !== null;

        const isGeoExtensionStepTwoValid =
            currentStep === 2 &&
            selectType === "geoExtension" &&
            hasValidGeoChanges(geoExtensionAmendment);

        const isChannelAmendmentStepTwoValid =
            currentStep === 2 &&
            selectType === "channelAmendment" &&
            hasValidChannelChanges(channelAmendment);

        const isGeoExtensionStepThreeValid =
            currentStep === 3 &&
            selectType === "geoExtension" &&
            hasBusinessJustification(
                geoExtensionAmendment.businessJustification
            );

        const isChannelAmendmentStepThreeValid =
            currentStep === 3 &&
            selectType === "channelAmendment" &&
            hasBusinessJustification(
                channelAmendment.businessJustification
            );

        const canEnableButton =
            isStepOneValid ||
            isGeoExtensionStepTwoValid ||
            isChannelAmendmentStepTwoValid ||
            isGeoExtensionStepThreeValid ||
            isChannelAmendmentStepThreeValid;

        return !canEnableButton;
    }, [currentStep, selectType, geoExtensionAmendment, channelAmendment]);





    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                aria-describedby={undefined}
                className="fixed left-1/2 top-1/2 z-50 grid w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 sm:rounded-lg"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="font-semibold tracking-tight flex items-center gap-2 text-base">
                        <TriangleAlert className="h-4 w-4 text-amber-500 shrink-0"/>
                        <span>Raise Amendment Request</span>
                        <span className="ml-auto text-sm font-normal text-muted-foreground">{namingIndicator}</span>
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
                            channelAmendment

                        }}
                        {...(currentStep === 3) && {
                            selectType, 
                            geoExtensionAmendment,
                            channelAmendment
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

                        disabled={isButtonDisabled}

                        onClick={handleForward}
                    >
                        {buttonTitleSet}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default AmendmentRequestPopup;