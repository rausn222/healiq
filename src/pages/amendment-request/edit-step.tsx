import {FC} from "react";
import {IEditStepProps} from "@/../shared/types/amendment-request";
import {EDIT_VIEW_COMPONENT} from "@/constants/amendment-request";

const EditStep: FC<IEditStepProps> = ({
    selectType, geoExtensionAmendment
}) => {

    if(selectType === "geoExtension"){
        const Component = EDIT_VIEW_COMPONENT[selectType] ?? null;
        return Component && (
            <Component 
                {...geoExtensionAmendment}
            />
        )
    }
}

export default EditStep;