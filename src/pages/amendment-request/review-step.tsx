import {FC} from "react";
import {IReviewStepProps} from "@/../shared/types/amendment-request";
import {REVIEW_VIEW_COMPONENT} from "@/constants/amendment-request";

const ReviewStep: FC<IReviewStepProps> = ({
    selectType, geoExtensionAmendment, channelAmendment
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
}

export default ReviewStep;