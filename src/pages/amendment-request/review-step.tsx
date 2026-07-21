import {FC} from "react";
import {IReviewStepProps} from "@/../shared/types/amendment-request";
import {REVIEW_VIEW_COMPONENT} from "@/constants/amendment-request";

const ReviewStep: FC<IReviewStepProps> = ({
    selectType, geoExtensionAmendment, channelAmendment,
    networkChangeDateAmendment, sourcingAmendment,
    customerChainAmendment
}) => {
    if(selectType === "geoExtension"){
        const Component = REVIEW_VIEW_COMPONENT[selectType] ?? null;
       
        return Component && (
            <Component 
                {...geoExtensionAmendment}
            />
        )
    }

    if(selectType === "channelAmendment"){
        const Component = REVIEW_VIEW_COMPONENT[selectType] ?? null;
       
        return Component && (
            <Component 
                {...channelAmendment}
            />
        )
    }


    if(selectType === "sourcingAmendment"){
        const Component = REVIEW_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...sourcingAmendment}
            />
        )
    }

    if(selectType === "networkChangeDateAmendment"){
        const Component = REVIEW_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...networkChangeDateAmendment}
            />
        )
    }

    if(selectType === "customerChainAmendment"){
        const Component = REVIEW_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...customerChainAmendment}
            />
        )
    }

}

export default ReviewStep;