import { useState } from "react";
import { useLocation } from "wouter";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Paperclip, Plus } from "lucide-react";
import { useFileAttachmentHandler } from "./useFileAttachmentHandler";
import { useAddClusterMutation, useAddEntityHandler } from "@/controllers/useReferenceData";
import type { ClusterMaster, DepotMaster } from "@/controllers/useReferenceData";

type ClustersTableProps = Readonly<{ data: ClusterMaster[] }>;
type AddClusterDialogProps = Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; depots: DepotMaster[] }>;
type ClustersTabProps = Readonly<{ clusters: ClusterMaster[]; depots: DepotMaster[] }>;

function ActiveBadge({ active }: { active: boolean }) {
    return active ? (
        <Badge variant="default" className="bg-green-600">Active</Badge>
    ) : (
        <Badge variant="secondary">Inactive</Badge>
    );
}

function ClustersTable({ data }: ClustersTableProps) {
    if (!data.length) return <p className="text-muted-foreground text-sm">No clusters found.</p>;

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Depot Names</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.map((cl) => (
                    <TableRow key={cl.cluster_id}>
                        <TableCell className="font-medium">{cl.cluster_name}</TableCell>
                        <TableCell>
                            {cl.depots?.length
                                ? cl.depots.map(d => d.depot_code).join(", ")
                                : "—"}
                        </TableCell>
                        <TableCell><ActiveBadge active={cl.is_active} /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function AddClusterDialog({ open, onOpenChange, depots }: AddClusterDialogProps) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [depotIds, setDepotIds] = useState<string[]>([]);
    const [stateIds, setStateIds] = useState<string[]>([]);
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const [, navigate] = useLocation();

    const addClusterMutation = useAddClusterMutation();
    const { handleSuccess, handleError } = useAddEntityHandler({
        entityName: "Cluster",
        onOpenChange,
        resetState: () => {
            setCode("");
            setName("");
            setDepotIds([]);
            setStateIds([]);
            resetAttachment();
        },
        navigate,
    });

    const handleSubmit = async () => {
        try {
            await addClusterMutation.mutateAsync({
                cluster_code: code,
                cluster_name: name,
                state_codes: stateIds,
                depot_codes: depotIds,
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
                        <Plus className="h-5 w-5" />
                        Add Cluster
                    </DialogTitle>
                    <DialogDescription>
                        Enter the details for the new cluster record. An approved-email attachment is required.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <div>
                            <Label htmlFor="cluster-name" className="text-sm font-medium">
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="cluster-name"
                                placeholder="e.g. Maharashtra West"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="cluster-attachment" className="text-sm font-medium">
                            Approved Email Attachment <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">(Max 300KB)</span>
                        </Label>
                        <div className="mt-1.5 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                                id="cluster-attachment"
                                type="file"
                                accept=".pdf,.eml,.msg"
                                onChange={handleAttachmentChange}
                                className="hidden"
                            />
                            <label htmlFor="cluster-attachment" className="cursor-pointer flex flex-col items-center gap-2">
                                <Paperclip className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-600">
                                    {fileName || "Click to attach approved email (PDF/EML/MSG)"}
                                </span>
                            </label>
                        </div>
                        {fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">⚠ {fileSizeError}</p>
                        )}
                        {(!code || !name || !attachment) && !fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">* Fields are required — Add button disabled without it.</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        className="bg-[#00b0d7] hover:bg-[#0099b8] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={!code || !name || !attachment || addClusterMutation.isPending || !!fileSizeError}
                    >
                        {addClusterMutation.isPending ? "Adding..." : "Add Cluster"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ClustersTab({ clusters, depots }: ClustersTabProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);

    return (
        <>
            <div className="flex justify-start mb-4">
                <Button
                    size="sm"
                    className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg"
                    onClick={() => setIsAddOpen(true)}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Add Cluster</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>
            <ClustersTable data={clusters} />
            <AddClusterDialog open={isAddOpen} onOpenChange={setIsAddOpen} depots={depots} />
        </>
    );
}
