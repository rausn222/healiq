import { type ReactNode, useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { REJECTION_REASONS, OTHER_REASON } from "@/constants/amendment-request";
import { IServiceRequestApproval, TApprovalStatus, IServiceRequestApprovalPayload } from "@/../shared/types/service-requests";
import { Clock, ThumbsUp, ThumbsDown, User, MessageSquare, CheckCircle2, XCircle, LoaderCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DateInput } from "@/components/ui/date-input"
import clsx from "clsx";

interface IApprovalChainTabProps {
    srApproval: IServiceRequestApproval[];
    isPending: boolean;
    onApprovalAction: (payload: IServiceRequestApprovalPayload, options?: { onSettled?: () => void }) => void;
}



const statusColors: Record<TApprovalStatus, string> = {
    Waiting:  "border-slate-200 bg-white text-slate-400",
    Pending:  "border-amber-300 bg-amber-50 text-amber-600",
    Approved: "border-emerald-300 bg-emerald-50 text-emerald-600",
    Rejected: "border-red-300 bg-red-50 text-red-500",
};

const statusIcons: Record<TApprovalStatus, ReactNode> = {
    Waiting:  <Clock className="h-4 w-4" />,
    Pending:  <Clock className="h-4 w-4" />,
    Approved: <CheckCircle2 className="h-4 w-4" />,
    Rejected: <XCircle className="h-4 w-4" />,
};



const ApprovalChainTab = ({ srApproval, isPending, onApprovalAction }: IApprovalChainTabProps) => {

    const [approvingId, setApprovingId] = useState<number | null>(null);
    const [rejectingId, setRejectingId] = useState<number | null>(null);
    const [approvalComment, setApprovalComment] = useState("");
    const [selectedReason, setSelectedReason] = useState("");
    const [otherComment, setOtherComment] = useState("");

    const isOther = selectedReason === OTHER_REASON;

    const approvalChain = useMemo(() => {
        return [...(srApproval ?? [])].sort((firstStep, secondStep) => firstStep.sequence_order - secondStep.sequence_order);
    }, [srApproval]);


    const isConfirmRejectionBtnDisabled = isOther ? !otherComment : !selectedReason;

    const approvalBtnClickHandler = (id: number) => {
        setApprovingId(id);
        setApprovalComment("");
    }

    const rejectBntClickHandler  = (id: number) => {
        setRejectingId(id);
        setSelectedReason("");
        setOtherComment("");
    }

    const cancelBtnHandler = () => {
        setApprovingId(null);
        setApprovalComment("");
        setRejectingId(null);
        setSelectedReason("");
        setOtherComment("");
    }

    const confirmApprovalHandler = useCallback(() => {
        const payload: IServiceRequestApprovalPayload = {
            action: "approve",
            business_justification: approvalComment,
        };

        onApprovalAction(payload, {
            onSettled: () => {
                setApprovingId(null);
                setApprovalComment("");
            }
        });
    }, [approvalComment, onApprovalAction, setApprovingId, setApprovalComment])


    const confirmRejectionHandler = useCallback(()=>{
        const payload: IServiceRequestApprovalPayload = {
            action: "reject",
            business_justification: isOther? otherComment : selectedReason,
        };

        onApprovalAction(payload, {
            onSettled: () => {
                setRejectingId(null);
                setSelectedReason("");
                setOtherComment("");
            }
        });
    },[selectedReason, otherComment, isOther, onApprovalAction, setRejectingId, setSelectedReason, setOtherComment])



    return (
        <div className="rounded-xl border bg-white shadow-sm p-6">
            <div className="space-y-0">
                {(approvalChain ?? []).map((step, idx)=>{
                    const isLast = idx === approvalChain.length - 1;
                    const isActionableStep = step.approval_status === "Pending" && approvalChain.slice(0, idx).every(
                        previousStep => previousStep.approval_status === "Approved"
                    );
                    return(
                        <div key={step.role} className="flex gap-4">
                            <div className="flex flex-col items-center w-8 flex-shrink-0">
                                <div className={clsx(
                                    "w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                                    statusColors[step.approval_status]
                                )}>
                                    {statusIcons[step.approval_status]}
                                </div>
                                {!isLast && <div className="w-px flex-1 bg-border mt-1.5 mb-1.5 min-h-[12px]" />}
                            </div>

                            <div className={`flex-1 min-w-0 ${isLast ? "pb-0" : "pb-5"}`}>
                                <div className="flex items-center justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <p className="text-sm font-semibold">{step.role}</p>
                                            <span className="text-sm text-muted-foreground">· {step.step_name}</span>
                                            {step.assigned_person && (
                                                <span className="text-sm text-slate-500 flex items-center gap-1">
                                                    <User className="h-3.5 w-3.5" /> {step.assigned_person}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {step.approval_status}
                                        </p>
                                        {step.approval_status === "Approved" && step.business_justification && (
                                            <p className="text-xs text-emerald-700 mt-0.5 flex items-start gap-1">
                                                <MessageSquare className="h-3 w-3 mt-0.5 shrink-0" />
                                                <span className="italic">{step.business_justification}</span>
                                            </p>
                                        )}
                                        {step.approval_status === "Rejected" && step.business_justification && (
                                            <p className="text-xs text-red-600 mt-0.5 italic">Reason: {step.business_justification}</p>
                                        )}
                                    </div>
                                    {isActionableStep && approvingId === null && rejectingId === null  && (
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <Button
                                                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                                                onClick={()=> approvalBtnClickHandler(step.id)}
                                            >
                                                <ThumbsUp className="h-4 w-4" /> Approve
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="gap-1.5 border-red-300 text-red-600 hover:bg-red-50"
                                                onClick={()=>rejectBntClickHandler(step.id)}
                                            >
                                                <ThumbsDown className="h-4 w-4" /> Reject
                                            </Button>
                                        </div>
                                    )}
                                </div>
                                {step.approval_status === "Pending" && approvingId === step.id && (
                                    <div className="mt-3 p-4 rounded-lg border border-emerald-200 bg-emerald-50 space-y-3">
                                        <p className="text-sm font-medium text-emerald-800">Confirm approval</p>
                                        {step.sequence_order === 1 && (
                                            <div>
                                                <Label className="text-xs font-medium text-emerald-800 mb-1.5 block">Effective Date</Label>
                                                <DateInput 
                                                    className="h-9 w-full max-w-[220px] rounded-md border border-emerald-200 bg-white px-3 text-sm"
                                                />
                                            </div>
                                        )}
                                        <div>
                                            <Label className="text-xs font-medium text-emerald-800 mb-1.5 block">
                                                Comment <span className="font-normal text-emerald-600">(optional)</span>
                                            </Label>
                                            <Textarea
                                                placeholder="Add a note for this approval…"
                                                className="resize-none bg-white border-emerald-200 text-sm focus-visible:ring-emerald-300"
                                                rows={3}
                                                value={approvalComment}
                                                onChange={e => setApprovalComment(e.target.value)}
                                            />
                                        </div>
                                        <div className="flex items-center gap-2 pt-1">
                                            <Button
                                                disabled={isPending}
                                                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                                                onClick={confirmApprovalHandler}
                                            >
                                                {isPending? (
                                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                                ):(
                                                    <CheckCircle2 className="h-4 w-4" />
                                                )}
                                                Confirm Approval
                                            </Button>
                                            <Button variant="ghost" onClick={cancelBtnHandler}>
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {step.approval_status === "Pending" && rejectingId === step.id && (
                                    <div className="mt-3 p-4 rounded-lg border border-red-200 bg-red-50 space-y-3">
                                        <p className="text-sm font-medium text-red-800">Select a reason for rejection:</p>
                                        <RadioGroup 
                                            value={selectedReason}
                                            onValueChange={(value)=>{
                                                setSelectedReason(value);
                                                setOtherComment("");
                                            }}
                                        >
                                            {REJECTION_REASONS.map((reason)=>(
                                                <div key={reason} className="flex items-center gap-2.5">
                                                    <RadioGroupItem value={reason} className="space-y-2 border border-red-700 data-[state=checked]:border-red-700 data-[state=checked]:text-red-700"/>
                                                    <Label className="text-sm cursor-pointer text-red-700">{reason}</Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                        {isOther && (
                                            <div className="pt-1">
                                                <Label className="text-xs font-medium text-red-800 mb-1.5 block">
                                                    Add a comment <span className="text-red-500">*</span>
                                                </Label>
                                                <Textarea
                                                    value={otherComment}
                                                    onChange={e => setOtherComment(e.target.value)}
                                                    placeholder="Describe the reason for rejection…"
                                                    className="resize-none bg-white border-red-200 text-sm focus-visible:ring-red-300"
                                                    rows={3}
                                                />
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 pt-1">
                                            <Button 
                                                className="gap-1.5 bg-red-600 hover:bg-red-700 text-white"
                                                disabled={isConfirmRejectionBtnDisabled}
                                                onClick={confirmRejectionHandler || isPending}
                                            >
                                                {isPending? (
                                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                                ):(
                                                    <XCircle className="h-4 w-4" />
                                                )}
                                                Confirm Rejection
                                            </Button>
                                            <Button 
                                                variant="ghost"
                                                onClick={cancelBtnHandler}
                                            >Cancel</Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}


export default ApprovalChainTab;

