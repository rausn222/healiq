import {FC} from "react";
import {ITypeStepProps} from "@/../shared/types/amendment-request";
import {TYPE_OPTIONS} from "@/constants/amendment-request";
import {CircleCheck, TriangleAlert} from "lucide-react"
import { Skeleton } from "@mui/material";
import clsx from "clsx";

const TypeStep: FC<ITypeStepProps> = ({
    selectType, selectTypeHandler, 
    isLoading, PendingRequest
}) => {

    if(isLoading){
        return (
            <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
                <div className="grid gap-2.5 py-1">
                    {(TYPE_OPTIONS ?? []).map(({id})=>(
                        <Skeleton 
                            key={id} variant="text" animation="wave" 
                            className="flex items-start gap-4 rounded-xl border p-4 text-left transition-all"
                        />
                    ))}
                </div>
            </div>
        )
    }
    return (
        <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
            <div className="grid gap-2.5 py-1">
                {(TYPE_OPTIONS ?? []).map(({id, label, description, icon: Icon, key})=>(
                    <button
                        key={id} type="button"
                        className={clsx(
                            "flex items-start gap-4 rounded-xl border p-4 text-left transition-all",
                            (selectType === key) ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500" : "border-border hover:border-blue-200 hover:bg-muted/30"
                        )}
                        onClick={()=>selectTypeHandler(key)}
                        aria-label={label}
                    >
                        <span className={clsx("mt-0.5 p-2 rounded-lg shrink-0", (selectType === key)? "bg-blue-100" : "bg-muted")}>
                            <Icon className={clsx("h-4 w-4", (selectType === key)? "text-blue-600":"text-muted-foreground")} />
                        </span>
                        <span className="flex-1">
                            <span className="block font-medium text-sm">{label}</span>
                            <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>
                        </span>
                        {(selectType === key) && (
                            <CircleCheck className="h-4 w-4 text-blue-500 shrink-0 mt-0.5"/>
                        )}
                    </button>
                ))}
                {PendingRequest}
            </div>
        </div>
    )
}

export default TypeStep;