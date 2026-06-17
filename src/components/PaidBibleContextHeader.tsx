import {BookOpen, MapPin, Clock} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {getCurrentMoc} from "@/utils/util_calculator"; 
import {type TCurrentMoc} from "@/../shared/types/overview";

interface PaidBibleContextHeaderProps {
    mocInfo?: TCurrentMoc
}


const PaidBibleContextHeader = ({mocInfo}: PaidBibleContextHeaderProps) => {
    const moc = getCurrentMoc();
    return (
        <div className="mb-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-[#0d8ecf] to-[#00b0d7] p-2.5 rounded-md">
                        <BookOpen className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">Paid Bible</h1>
                        <p className="text-sm text-muted-foreground mt-0.5">Assortment &amp; Listing Automation · What to sell · Where · To Whom · How · When</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="gap-1.5 text-xs">
                        <MapPin className="h-3 w-3" /> All India
                    </Badge>
                    <Badge variant="outline" className="gap-1.5 text-xs">
                        <Clock className="h-3 w-3" /> {mocInfo ?? `MOC ${moc.number} · ${moc.label}`}
                    </Badge>
                    {/* <Button size="sm" variant="outline" className="gap-1.5">
                        <RefreshCw className="h-3.5 w-3.5" /> Sync Listing Master
                    </Button> */}
                </div>
            </div>
        </div>
    )
}

export default PaidBibleContextHeader;