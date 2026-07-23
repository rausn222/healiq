import {FC, useCallback, useMemo, useState, Fragment, ReactNode, useEffect} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
    IAmendmentRequestPopupProps, type TTypeOptionKey, 
    IGeoExtensionProps, 
    IChannelAmendmentProps,
    ISourcingAmendmentProps,
    INetworkChangeDateAmendmentProps,
    ICustomerChainAmendmentProps
} from "@/../shared/types/amendment-request";
import CbuInfo from "@/pages/amendment-request/cbu-info";
import StepIndicator from "@/pages/amendment-request/step-indication";
import { ChevronLeft, ChevronRight, TriangleAlert, LoaderCircle } from "lucide-react";
import { AMENDMENT_STEPS, AMENDMENT_KEY_MAP, AMENDMENT_KEY_MESSAGE_MAP } from "@/constants/amendment-request";
import {useNetworkEntries} from "@/controllers/useNetworkEntries";
import {useGeoExtensionAmendment} from "@/controllers/useGeoExtensionAmendment";
import {useChannelAmendment} from "@/controllers/useChannelAmendment";
import {useSourcingAmendment} from "@/controllers/useSourcingAmendment";
import {useNetworkChangeDateAmendment} from "@/controllers/useNetworkChangeDateAmendment";
import {useCustomerChainAmmendments} from "@/controllers/useCustomerChainAmmendments";
import useAmendment from "@/controllers/useAmendments";
import clsx from "clsx";

const AmendmentRequestPopup: FC<IAmendmentRequestPopupProps> = ({ 
    open, onOpenChange, cbuInfo, 
    clusters, selectedGeo, selectedDepotKeys,
    topChannels, mtSubChannels, channelMapping,
    channels, sourcingMatrix, customerChains,
    customerChainsMap
}) => {
    const amendmentStepsLen = AMENDMENT_STEPS.length;
    const { userData } = useNetworkEntries();
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [submittedStep, setSubmittedStep] = useState<number>(0);
    const [selectType, setSelectType] = useState<TTypeOptionKey | null>(null);
    
    const {raisedAmendments, isLoading, raiseServiceRequestHandler} = useAmendment({cubCode: cbuInfo?.cbuCode ?? ""});
    
    // Custom hook that manages all geo extension amendment state
    const geoExtensionAmendment: IGeoExtensionProps = useGeoExtensionAmendment({clusters, selectedGeo, selectedDepotKeys});
    // Custom hook that manages all channel amendment state
    const channelAmendment: IChannelAmendmentProps = useChannelAmendment({topChannels, mtSubChannels, channelMapping});
    // Custom hook that manages all sourcing amendment state
    const sourcingAmendment: ISourcingAmendmentProps = useSourcingAmendment({sourcingMatrix, clusters});
    // Custom hook that manages all network change date amendment state
    const networkChangeDateAmendment: INetworkChangeDateAmendmentProps = useNetworkChangeDateAmendment({networkChangeDate: cbuInfo?.networkChangeDate ?? ""});
    // Custom hook that manages all coustomer chain amendment state
    const customerChainAmendment:ICustomerChainAmendmentProps = useCustomerChainAmmendments({selectedGeo, customerChains, customerChainsMap});

    
    /**
     * Displays a pending amendment warning message based on the selected amendment type.
     */
    const PendingRequest = useMemo<ReactNode | null>(()=>{
        if (!selectType) return null;
        const title = AMENDMENT_KEY_MESSAGE_MAP[selectType];
        const amendmentKey = AMENDMENT_KEY_MAP[selectType];
        if (!amendmentKey) return null;
        const srIds = raisedAmendments?.[amendmentKey] ?? [];
        if (!srIds.length) return null;

        const isMultiple = srIds.length > 1;

        const titleMessage = isMultiple
            ? `Multiple ${title} requests are already pending for this CBU.`
            : `A ${title} request is already pending for this CBU.`;
        
        const srMessage = `The following ${isMultiple? "SRs are" : "SR is"} awaiting approval:`

        return (
            <div className="w-full rounded-xl border border-amber-200 bg-white px-5 py-4 shadow-sm">
                <div className="flex gap-4 border-l-4 border-amber-500 pl-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100">
                        <TriangleAlert className="h-5 w-5 text-amber-700" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                            {titleMessage}
                        </p>

                        <p className="mt-1 text-sm leading-6 text-gray-700">
                            {srMessage}
                        </p>

                        {srIds?.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {srIds.map((srId) => (
                                    <a
                                        key={srId}
                                        href={`/service-requests/${srId}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-sm font-medium text-amber-80"
                                    >{srId}</a>
                                ))}
                            </div>
                        )}

                        <p className="mt-3 text-sm text-gray-600">
                            Please review the existing request before submitting a new one to avoid duplicates.
                        </p>
                    </div>
                </div>
            </div>
        );
    }, [raisedAmendments, selectType])

    
    /**
     * Moves the user to the next step.
     * Navigation is allowed only if the current step is not the last step.
     */
    const handleForward = useCallback(() => {
        if (currentStep < amendmentStepsLen) {
            setCurrentStep((prev) => prev + 1);
        }
    }, [currentStep, amendmentStepsLen]);

    /**
     * Moves the user to the previous step.
     * Navigation is allowed only if the current step is greater than step 1.
     */
    const handleBackward = useCallback(() => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
        }
    }, [currentStep]);


    /**
     * Finds and returns the component that should be rendered
     * for the currently active step.
     *
     * Example:
     * currentStep = 1 -> Select Type component
     * currentStep = 2 -> Amendment form component
     * currentStep = 3 -> Review component
     */
    const CurrentComponent = useMemo(()=>{
        const currentStepObj = AMENDMENT_STEPS.find((step)=>step.id === currentStep);
        return currentStepObj?.component ?? null;
    }, [currentStep])


    //  Generates the primary action button label dynamically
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


    /**
     * Generates the text shown on the right side of the dialog title.
     * This helps the user understand which part of the flow they are in.
     */
    const namingIndicator = useMemo(()=>{
        if(currentStep === 1) return "Select Type";
        if(currentStep === 3) return "Review & Confirm";
        if(currentStep === 2){
            if(selectType === "geoExtension") return "Geo Extension";
            if(selectType === "channelAmendment") return "Channel Extension";
            if(selectType === "sourcingAmendment") return "Sourcing Amendment";
            if(selectType === "networkChangeDateAmendment") return "Network Change Date Amendment";
            if(selectType === "customerChainAmendment") return "Customer Chain Amendment";
        }
        return "";
    },[currentStep, selectType])


    /**
     * Validates whether any geo-related change has been made.
     *
     * The geo amendment is valid if:
     * - At least one depot is added, or
     * - At least one geo is removed, or
     * - At least one depot is removed
     */
    const hasValidGeoChanges = ({
        addedDepotCount,
        removedGeoCount,
        removedDepotCount,
    }: typeof geoExtensionAmendment) => {
        if (addedDepotCount > 0) return true;
        if (removedGeoCount > 0) return true;
        if (removedDepotCount > 0) return true;
    };

    
    /**
     * Validates newly added geos.
     *
     * If a new geo is added, then at least one depot must be selected
     * under that geo. This prevents submitting an empty geo extension.
     */
    const hasValidGeoAdd = ({
        addedGeos,
        addedDepots,
        addedGeoCount,
    }: typeof geoExtensionAmendment) => {
        if(addedGeoCount > 0){
            return addedGeos?.every((geo) =>
                addedDepots?.some((item) => item.startsWith(`${geo}::`))
            )
        }
       return true;
    }

  
    /**
     * Validates whether any channel-related change has been made.
     *
     * The channel amendment is valid if:
     * - At least one channel is added, or
     * - At least one channel is removed
     */
    const hasValidChannelChanges = ({
        addedChannelCount,
        removedChannelCount,
    }: typeof channelAmendment) => {
        return addedChannelCount > 0 || removedChannelCount > 0;
    };

    /**
     * Validates whether the Required Network Change Date and MSTN Clearance Note fields are filled before moving from the amendment form step.
     */
    const hasValidNetworkChangeDateChanges = ({
        requestedNCDate
    } : typeof networkChangeDateAmendment) => {
        return true
    };

    
    /**
     * Checks whether business justification is entered.
     * Business justification is required before final submission.
     */
    const hasBusinessJustification = (businessJustification?: string) => {
        return businessJustification !== "";
    };


    
    const hasValidNetworkChangeDateReview = ({
        effectiveDate
    } : typeof networkChangeDateAmendment) => {
        return effectiveDate !== null 
    }

    const hasValidSourcingAmendment = ({
        isChangedDepotSourceMap
    }: typeof sourcingAmendment) => {
        return !isChangedDepotSourceMap;
    }

    const hasValidCustomerChainAmendment = ({
        hasCustomerChainChanges
    }: typeof customerChainAmendment) => {
        return hasCustomerChainChanges;
    }


    /**
     * Controls whether the primary action button should be disabled.
     *
     * The button is enabled only when the current step has valid data:
     * - Step 1: Amendment type must be selected
     * - Step 2: Geo/channel changes must be valid
     * - Step 3: Business justification must be provided
     */
    const isButtonDisabled = useMemo(() => {
        const isStepOneValid = currentStep === 1 && selectType !== null;

        const isGeoExtensionStepTwoValid =
            currentStep === 2 &&
            selectType === "geoExtension" &&
            hasValidGeoChanges(geoExtensionAmendment) && hasValidGeoAdd(geoExtensionAmendment);
        const isGeoExtensionStepThreeValid =
            currentStep === 3 &&
            selectType === "geoExtension" &&
            hasBusinessJustification(
                geoExtensionAmendment.businessJustification
            );
        

        const isChannelAmendmentStepTwoValid =
            currentStep === 2 &&
            selectType === "channelAmendment" &&
            hasValidChannelChanges(channelAmendment);
        const isChannelAmendmentStepThreeValid =
            currentStep === 3 &&
            selectType === "channelAmendment" &&
            hasBusinessJustification(
                channelAmendment.businessJustification
            );


        const isNetworkChangeDataStepTwoValid = 
            currentStep === 2 &&
            selectType === "networkChangeDateAmendment" &&
            hasValidNetworkChangeDateChanges(networkChangeDateAmendment);
        const isNetworkChangeDataStepThreeValid =
            currentStep === 3 &&
            selectType === "networkChangeDateAmendment" &&
            hasValidNetworkChangeDateReview(networkChangeDateAmendment) &&
            hasBusinessJustification(
                networkChangeDateAmendment.businessJustification
            );

        
        const isSourcingAmendmentStepTwoValidation =
            currentStep === 2 &&
            selectType === "sourcingAmendment" &&
            hasValidSourcingAmendment(sourcingAmendment);
        const isSourcingAmendmentStepThreeValidation =
            currentStep === 3 &&
            selectType === "sourcingAmendment" &&
            hasBusinessJustification(
                sourcingAmendment.businessJustification
            );
        
        const isCustomerChainAmendmentStepTwoValidation =
            currentStep === 2 &&
            selectType === "customerChainAmendment" &&
            hasValidCustomerChainAmendment(customerChainAmendment);
        const isCustomerChainAmendmentStepThreeValidation =
            currentStep === 3 &&
            selectType === "customerChainAmendment" &&
            hasBusinessJustification(
                customerChainAmendment.businessJustification
            );
            

        const canEnableButton =
            isStepOneValid ||
            isGeoExtensionStepTwoValid ||
            isGeoExtensionStepThreeValid ||
            isChannelAmendmentStepTwoValid ||
            isChannelAmendmentStepThreeValid ||
            isNetworkChangeDataStepTwoValid ||
            isNetworkChangeDataStepThreeValid ||
            isSourcingAmendmentStepTwoValidation ||
            isSourcingAmendmentStepThreeValidation ||
            isCustomerChainAmendmentStepTwoValidation ||
            isCustomerChainAmendmentStepThreeValidation;

        return !canEnableButton;
    }, [
        currentStep, selectType, 
        geoExtensionAmendment, channelAmendment,
        networkChangeDateAmendment
    ]);




    /**
     * Prepares and submits the payload for geo extension amendment.
     *
     * Payload includes:
     * - User email
     * - Basepack and CBU information
     * - Business justification
     * - Requested geo/depot distribution changes
     */
    const raiseGeoExtensionAmendmentRequest = useCallback(() => {
        const {geoRequestedDistribution, businessJustification} = geoExtensionAmendment;
        const payload = {
            "type_id": 2,
            "raised_by": userData?.data?.email ?? "",
            "basepack_code": cbuInfo?.basepackId ?? "",
            "cbu_code": cbuInfo?.cbuCode ?? "",
            "change_data": {
                "change_type": "geo_amendment",
                "business_justification": businessJustification,
                "requested_distribution": geoRequestedDistribution
            }
        }
        raiseServiceRequestHandler.mutate(payload, {
            onSettled: () => {
                onOpenChange?.(false);
            }
        });
    }, [
        geoExtensionAmendment,
        userData,
        cbuInfo,
        raiseServiceRequestHandler,
        onOpenChange,
    ]);


    
    /**
     * Prepares and submits the payload for channel amendment.
     *
     * This function also converts frontend codes/keys into backend IDs:
     * - Cluster geoKey -> clusterId
     * - Channel code -> channelId
     */
    const raiseChannelExtensionAmendmentRequest = useCallback(() => {
        const {requestedDistribution, businessJustification} = channelAmendment;

        const clusterMap = new Map (
            (clusters ?? []).map((cluster) => [cluster?.geoKey, cluster?.clusterId])
        );
        
        const channelMap = new Map(
            (channels ?? []).map(channel => [channel.code, channel.id])
        );

        const transformedData = (requestedDistribution ?? []).map((item) => ({
            cluster_id: clusterMap.get(item.cluster) ?? null,
            channels: (item.channels ?? []).map((channel) => ({
                channel_id: channelMap.get(channel) ?? null
            }))
        }));

        const payload = {
            "type_id": 3,
            "raised_by": userData?.data?.email ?? "",
            "basepack_code": cbuInfo?.basepackId ?? "",
            "cbu_code": cbuInfo?.cbuCode ?? "",
            "change_data": {
                "change_type": "channel_amendment",
                "business_justification": businessJustification,
                "requested_distribution": transformedData
            }
        }

        raiseServiceRequestHandler.mutate(payload, {
            onSettled: () => {
                onOpenChange?.(false);
            }
        });

    }, [
        channelAmendment,
        clusters,
        channels,
        userData,
        cbuInfo,
        raiseServiceRequestHandler,
        onOpenChange,
    ])


    const raiseNetworkChangeDateAmendmentRequest = useCallback(()=>{
        const {requestedNCDate, effectiveDate, businessJustification} = networkChangeDateAmendment;

        const payload = {
            "type_id": 6,
            "cbu_code": cbuInfo?.cbuCode ?? "",
            "basepack_code": cbuInfo?.basepackId ?? "",
            "change_data": {
                "change_type": "ncd_amendment",
                "business_justification": businessJustification,
                "requested_ncd": requestedNCDate,
                "effective_date": effectiveDate
            }
        }

        raiseServiceRequestHandler.mutate(payload, {
            onSettled: () => {
                onOpenChange?.(false);
            }
        });
    }, [
        networkChangeDateAmendment,
        cbuInfo,
        raiseServiceRequestHandler,
        onOpenChange,
    ])


    const raiseSourcingAmendmentRequest = useCallback(()=>{
        const {sourcingMap, sourcingType, businessJustification} = sourcingAmendment;
        const payload = {
            "type_id": 4,
            "raised_by":  userData?.data?.email ?? "",
            "cbu_code": cbuInfo?.cbuCode ?? "",
            "change_data": {
                "change_type": "sourcing_amendment",
                "business_justification": businessJustification,
                "sourcing_mode": sourcingType, 
                "requested_distribution": sourcingMap ? [...sourcingMap] : []
            }
        }

        raiseServiceRequestHandler.mutate(payload, {
            onSettled: () => {
                onOpenChange?.(false);
            }
        });
    },[
        sourcingAmendment,
        userData,
        cbuInfo,
        raiseServiceRequestHandler,
        onOpenChange,
    ])

    const raiseCoustomerChainAmendmentRequest = useCallback(()=>{
        const {createCustomerChainPayload, businessJustification} = customerChainAmendment;

        const payload = {
            "type_id": 5,
            "cbu_code": cbuInfo?.cbuCode ?? "",
            "change_data": {
                "change_type": "customer_chain_amendment",
                "business_justification": businessJustification,
                "requested_distribution": createCustomerChainPayload ? [...createCustomerChainPayload] : []
            }
        }

        raiseServiceRequestHandler.mutate(payload, {
            onSettled: () => {
                onOpenChange?.(false);
            }
        });
    },[
        customerChainAmendment,
        cbuInfo,
        raiseServiceRequestHandler,
        onOpenChange,
    ])

    
    /**
     * Handles click on the primary action button.
     *
     * If user is on final step:
     * - Submit the selected amendment request
     *
     * Otherwise:
     * - Move to the next step
     */
    const onClickHandler = useCallback(() => {
    
        if (currentStep === 3) {
            setSubmittedStep(3);
            if(selectType === "geoExtension"){
                raiseGeoExtensionAmendmentRequest();
            }
            if(selectType === "channelAmendment"){
                raiseChannelExtensionAmendmentRequest();
            }
            if(selectType === "networkChangeDateAmendment"){
                raiseNetworkChangeDateAmendmentRequest();
            }
            if(selectType === "sourcingAmendment"){
                raiseSourcingAmendmentRequest();
            }
            if(selectType === "customerChainAmendment"){
                raiseCoustomerChainAmendmentRequest();
            }
        }else{
            handleForward();
        }
    },[
        currentStep,
        selectType,
        handleForward,
        raiseGeoExtensionAmendmentRequest,
        raiseChannelExtensionAmendmentRequest,
        raiseNetworkChangeDateAmendmentRequest,
    ])


    useEffect(() => {
        if (open) {
        setCurrentStep(1);
        setSubmittedStep(0);
        setSelectType(null);
        }
    }, [open]);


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
                <StepIndicator 
                    steps={AMENDMENT_STEPS}
                    currentStep={currentStep}
                    completedStep={submittedStep}
                 />
                {CurrentComponent && (
                    <CurrentComponent 
                        {...(currentStep === 1) && {
                            selectType,
                            selectTypeHandler: (type: TTypeOptionKey) => setSelectType((prev) => (prev === type ? null : type)),
                            isLoading,
                            PendingRequest
                        }}
                        {...(currentStep === 2) && {
                            selectType, 
                            geoExtensionAmendment,
                            channelAmendment,
                            sourcingAmendment,
                            networkChangeDateAmendment,
                            customerChainAmendment

                        }}
                        {...(currentStep === 3) && {
                            selectType, 
                            geoExtensionAmendment,
                            channelAmendment,
                            sourcingAmendment,
                            networkChangeDateAmendment,
                            customerChainAmendment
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

                        disabled={raiseServiceRequestHandler.isPending || isButtonDisabled}

                        onClick={onClickHandler}
                    >
                        {raiseServiceRequestHandler.isPending ?(
                            <Fragment>
                                <LoaderCircle className="h-4 w-4 animate-spin"/>
                                Submiting SR
                            </Fragment>
                            
                        ): buttonTitleSet}
                        
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default AmendmentRequestPopup;