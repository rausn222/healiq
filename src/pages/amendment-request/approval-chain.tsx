import { APPROVAL_CHAIN } from "@/constants/amendment-request";

const ApprovalChain = () => {
    return (
        <div className="rounded-xl border border-border bg-muted/20 p-4 shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Approval Chain</p>
            <div className="flex flex-wrap items-center gap-2">
                {(APPROVAL_CHAIN ?? []).map((item, idx) => (
                    <div key={item} className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full border bg-white px-3 py-1 text-xs font-medium text-foreground shadow-xs">
                            {item}
                        </span>
                        {idx + 1 !== APPROVAL_CHAIN.length && (
                            <span className="text-xs text-muted-foreground">→</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ApprovalChain;