import {FC} from "react";
import {IEditStepProps} from "@/../shared/types/amendment-request";
import {EDIT_VIEW_COMPONENT} from "@/constants/amendment-request";

const EditStep: FC<IEditStepProps> = ({
    selectType, 
    geoExtensionAmendment, 
    channelAmendment,
    sourcingAmendment
}) => {

    if(selectType === "geoExtension"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...geoExtensionAmendment}
            />
        )
    }

    if(selectType === "channelAmendment"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...channelAmendment}
            />
        )
    }

    if(selectType === "sourcingAmendment"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...sourcingAmendment}
            />
        )
    }

    return null;
}

export default EditStep;