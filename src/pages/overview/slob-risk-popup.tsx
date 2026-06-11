import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableHeader, TableRow, TableHead } from "@/components/ui/table";
import {IPopupProps} from "@/../shared/types/overview";

const SlobRiskPopup = ({open, onOpenChange, items, total, pageSize}: IPopupProps) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent 
                className="fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-5xl"
                data-testid="slob-risk-popup"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <DialogTitle className="text-lg font-semibold leading-none tracking-tight">SLOB Risk</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">CBU status is Network Transition Complete AND Predecessor DOH exceeds Successor DOH by more than 5 days</DialogDescription>
                </DialogHeader>
                <div className="overflow-auto max-h-[60vh]">
                    <div className="relative w-full overflow-auto">
                        <Table className="w-full caption-bottom text-sm">
                            <TableHeader className="[&_tr]:border-b">
                                <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">CBU Code</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Description</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Mat. Status</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Predecessor Code</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Predecessor DOH</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Successor DOH</TableHead>
                                    <TableHead className="h-12 px-4 text-left align-middle text-muted-foreground [&:has([role=checkbox])]:pr-0 text-xs font-semibold">Last Updated</TableHead>
                                </TableRow>
                            </TableHeader>
                        </Table>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default SlobRiskPopup;