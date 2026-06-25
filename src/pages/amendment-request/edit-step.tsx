import {FC} from "react";
import {IEditStepProps} from "@/../shared/types/amendment-request";
import {EDIT_VIEW_COMPONENT} from "@/constants/amendment-request";

const EditStep: FC<IEditStepProps> = ({
    selectType, clusters, selectedGeo, selectedDepotKeys
}) => {

    const Component = EDIT_VIEW_COMPONENT?.[selectType] ?? null;

    return (
        <Component 
            {...(selectType === "geoExtension") && {
                clusters, selectedGeo,
                selectedDepotKeys
            }}
        />
    )
}

export default EditStep;