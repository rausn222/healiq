import {FC} from "react";
import {IChannelAmendmentProps} from "@/../shared/types/amendment-request";
import {CHANNEL_AMENDMENT_INDICATOR} from "@/constants/amendment-request";

const ChannelAmendmentEdit: FC<IChannelAmendmentProps> = () => {
    return (
        <div className="max-h-[52vh] overflow-y-auto pr-1 -mr-1">
            <div className="space-y-3">

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground py-2 border-b">
                    {(CHANNEL_AMENDMENT_INDICATOR ?? []).map(({label, style, icon:Icon})=>(
                        <span className="flex items-center gap-1.5" key={label}>
                            <span className={`w-3.5 h-3.5 rounded border-2 ${style} inline-flex items-center justify-center shrink-0`}>
                                {Icon && <Icon className="h-2 w-2 text-white"/>}
                            </span>
                            {label}
                        </span>
                    ))}
                </div>

            </div>
        </div>
    )
}

export default ChannelAmendmentEdit;