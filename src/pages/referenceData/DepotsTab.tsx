import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Paperclip, Plus } from "lucide-react";
import { useFileAttachmentHandler } from "./useFileAttachmentHandler";
import { useReferenceData, useAddDepotMutation, useAddEntityHandler, type DepotMaster } from "@/controllers/useReferenceData";
import { addDepotButton, addDepotDescription, addDepotTitle, addLabel, approvedMailLabel, clusterLabel, depotCode, depotNameLabel, fileAttachMessage, maxLabel, noCluster, noData, status, tableHeader, validationError } from "@/constants/depots-tab";
import { cancelButtonLabel } from "@/lib/constants";

type DepotsTableProps = Readonly<{ data: DepotMaster[] }>;
type AddDepotDialogProps = Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>;
type DepotsTabProps = Readonly<{ depots: DepotMaster[] }>;

function ActiveBadge({ active }: { active: boolean }) {
    return active ? (
        <Badge variant="default" className="bg-green-600">{status?.active}</Badge>
    ) : (
        <Badge variant="secondary">{status?.inactive}</Badge>
    );
}

function DepotsTable({ data }: DepotsTableProps) {
    return (
        <>
            {data?.length <= 0 ? <p className="text-muted-foreground text-sm">{noData}</p> :
                <Table>
                    <TableHeader>
                        <TableRow>
                            {tableHeader?.map((head, index) => <TableHead key={`table-${index}-${head}`}>{head}</TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((dp) => (
                            <TableRow key={dp.depot_id}>
                                <TableCell className="font-mono font-medium">{dp.depot_code}</TableCell>
                                <TableCell>{dp.depot_name ?? "—"}</TableCell>
                                <TableCell><ActiveBadge active={dp.is_active} /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>}
        </>
    );
}

function AddDepotDialog({ open, onOpenChange }: AddDepotDialogProps) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [clusterId, setClusterId] = useState<string | null>(null);
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const { clustersListAll } = useReferenceData();
    const [, navigate] = useLocation();

    const addDepotMutation = useAddDepotMutation();
    const { handleSuccess, handleError } = useAddEntityHandler({
        entityName: "Depot",
        onOpenChange,
        resetState: () => {
            setCode("");
            setName("");
            setClusterId(null);
            resetAttachment();
        },
        navigate,
    });

    const handleSubmit = async () => {
        try {
            await addDepotMutation.mutateAsync({
                depot_code: code,
                depot_name: name,
                cluster_id: clusterId,
                attachment: attachment || "",
            });
            handleSuccess();
        } catch (error) {
            handleError(error as Error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />{addDepotTitle}
                    </DialogTitle>
                    <DialogDescription>{addDepotDescription}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="depot-code" className="text-sm font-medium">
                                {depotCode} <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="depot-code"
                                placeholder="e.g. MUM"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
                        <div>
                            <Label htmlFor="depot-name" className="text-sm font-medium">
                                {depotNameLabel}
                            </Label> <span className="text-red-500">*</span>
                            <Input
                                id="depot-name"
                                placeholder="Depot name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="depot-cluster" className="text-sm font-medium">{clusterLabel}</Label>
                        <span className="text-red-500">*</span>
                        <Select value={clusterId || "none"} onValueChange={(value) => setClusterId(value === "none" ? null : value)}>
                            <SelectTrigger id="depot-cluster" className="mt-1.5">
                                <SelectValue placeholder={noCluster} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">{noCluster}</SelectItem>
                                {clustersListAll?.map((cluster: any) => (
                                    <SelectItem key={cluster.cluster_id} value={cluster.cluster_id}>
                                        {cluster.cluster_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="depot-attachment" className="text-sm font-medium">
                            {approvedMailLabel} <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">{maxLabel}</span>
                        </Label>
                        <div className="mt-1.5 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                                id="depot-attachment"
                                type="file"
                                accept=".pdf,.eml,.msg"
                                onChange={handleAttachmentChange}
                                className="hidden"
                            />
                            <label htmlFor="depot-attachment" className="cursor-pointer flex flex-col items-center gap-2">
                                <Paperclip className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-600">
                                    {fileName || fileAttachMessage}
                                </span>
                            </label>
                        </div>
                        {fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">⚠ {fileSizeError}</p>
                        )}
                        {(!code || !name || !clusterId || !attachment) && !fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">{validationError}</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>{cancelButtonLabel}</Button>
                    <Button data-testid="submit-depot"
                        className="bg-[#00b0d7] hover:bg-[#0099b8] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={!code || !name || !clusterId || !attachment || addDepotMutation.isPending || !!fileSizeError}
                    >
                        {addDepotMutation.isPending ? addDepotButton?.pendingLabel : addDepotButton?.activeLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function DepotsTab({ depots }: DepotsTabProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);

    return (
        <>
            <div className="flex justify-start mb-4">
                <Button size="sm" className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg" onClick={() => setIsAddOpen(true)} >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">{addDepotTitle}</span>
                    <span className="sm:hidden">{addLabel}</span>
                </Button>
            </div>
            <DepotsTable data={depots} />
            <AddDepotDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
        </>
    );
}
