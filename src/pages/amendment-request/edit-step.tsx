import {FC} from "react";
import {IEditStepProps} from "@/../shared/types/amendment-request";
import {EDIT_VIEW_COMPONENT} from "@/constants/amendment-request";

const EditStep: FC<IEditStepProps> = ({
    selectType, 
    geoExtensionAmendment, 
    channelAmendment,
    sourcingAmendment,
    networkChangeDateAmendment,
    customerChainAmendment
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

    if(selectType === "networkChangeDateAmendment"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...networkChangeDateAmendment}
            />
        )
    }

    if(selectType === "customerChainAmendment"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...customerChainAmendment}
            />
        )
    }
    

    return null;
}

export default EditStep;