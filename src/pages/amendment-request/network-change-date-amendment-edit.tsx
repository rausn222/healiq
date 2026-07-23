import {FC} from "react";
import {Label} from "@/components/ui/label";
import {DateInput} from "@/components/ui/date-input";
import {Textarea} from "@/components/ui/textarea";
import {TriangleAlert} from "lucide-react";
import { INetworkChangeDateAmendmentProps } from "@/../shared/types/amendment-request";
import { formatDateForInput } from "@/utils/paidbible_utils";
import { BusinessJustificationEdit } from "./business-justification";

const NetworkChangeDateAmendmentEdit: FC<INetworkChangeDateAmendmentProps> = ({
    currentNetworkChangeDate, requestedNetworkChangeDate,
    requestedNCDate, setRequestedNCDate,
    clearanceNote, setClearanceNote,
    businessJustification,
    effectiveDate,
    setBusinessJustification, setEffectiveDate
}) => {
    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-5">
                <div className="rounded-lg border bg-amber-50 border-amber-200 px-4 py-3 flex items-center gap-2.5">
                    <TriangleAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5"/>
                    <p className="text-xs text-amber-800">
                        Use this amendment when MSTN clearance was not met during the MOC cycle check, requiring the network change date to be pushed out.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium">Current Network Change Date</Label>
                        <div className="h-9 flex items-center px-3 rounded-md border bg-muted/30 text-sm font-mono">{currentNetworkChangeDate}</div>
                    </div>
                    <div className="space-y-1.5">
                        <Label className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium">
                            Requested Network Change Date <span className="text-red-500">*</span>
                        </Label>
                        <DateInput
                            className="h-9 w-full rounded-md border px-3 text-sm font-mono"
                            value={formatDateForInput(requestedNCDate)}
                            onChange={(e)=>setRequestedNCDate(e.target.value)}
                            min={formatDateForInput(requestedNetworkChangeDate) ?? null}
                        />
                    </div>
                </div>


                {/* MSTN Clearance Note */}
                <div className="space-y-1.5">
                    <Label className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium">MSTN Clearance Note</Label>
                    <Textarea
                        className="min-h-[60px] resize-none text-sm"
                        placeholder="Describe the MSTN clearance gap identified during the MOC cycle check…"
                        rows={2}
                        value={clearanceNote ?? ""}
                        onChange={(e) => setClearanceNote(e.target.value)}
                    />
                </div>

                <BusinessJustificationEdit
                    effectiveDate={effectiveDate}
                    businessJustification={businessJustification}
                    setEffectiveDate={setEffectiveDate}
                    setBusinessJustification={setBusinessJustification}
                />
            </div>
        </div>
    )
}

export default NetworkChangeDateAmendmentEdit;