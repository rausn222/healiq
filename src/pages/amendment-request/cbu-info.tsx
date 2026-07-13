import { TitleCell } from "@/components/Tooltips";
import {ICbuInfoProps} from "@/../shared/types/amendment-request";

const CbuInfo = ({ cbuCode, materialDescription, brand }: ICbuInfoProps) => {
    return (
        <div className="bg-muted/40 rounded-lg px-4 py-2.5 flex flex-wrap gap-3 text-sm border">
            <span>
                <span className="text-muted-foreground text-xs mr-2">CBU</span>
                <span className="font-mono font-semibold">{cbuCode ?? null}</span>
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="text-muted-foreground truncate max-w-[280px]">
                {materialDescription && (
                    <TitleCell title={materialDescription} />
                )}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <div 
                className="whitespace-nowrap inline-flex items-center rounded-md px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate border [border-color:var(--badge-outline)] shadow-xs text-xs h-5"
            >
                {brand ?? null}
            </div>
        </div>
    )
}

export default CbuInfo;