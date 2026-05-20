import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
import { useReferenceData, type DepotMaster } from "@/controllers/useReferenceData";

type DepotsTableProps = Readonly<{ data: DepotMaster[] }>;
type AddDepotDialogProps = Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>;
type DepotsTabProps = Readonly<{ depots: DepotMaster[] }>;

function ActiveBadge({ active }: { active: boolean }) {
    return active ? (
        <Badge variant="default" className="bg-green-600">Active</Badge>
    ) : (
        <Badge variant="secondary">Inactive</Badge>
    );
}

function DepotsTable({ data }: DepotsTableProps) {
    if (!data.length) return <p className="text-muted-foreground text-sm">No depots found.</p>;

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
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
        </Table>
    );
}

function AddDepotDialog({ open, onOpenChange }: AddDepotDialogProps) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [clusterId, setClusterId] = useState<string | null>(null);
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { clustersListAll } = useReferenceData();
    const [, navigate] = useLocation();

    const addDepotMutation = useMutation({
        mutationFn: async (data: { depot_code: string; depot_name: string; cluster_id?: string | null; attachment: string }) => {
            const res = await fetch(`${API_BASE}/api/v1/master-data/depots`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                if (res.status === 401) {
                    toast({
                        title: "Add depot failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    });
                    navigate("/");
                    onOpenChange(false);
                    throw new Error("Unauthorized");
                }
                throw new Error("Failed to add depot");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/depots`] });
            toast({
                title: "Success",
                description: `Depot "${code}" has been added successfully.`,
                variant: "default",
                className: "bg-emerald-400 text-white border-emerald-500"
            });
            onOpenChange(false);
            setCode("");
            setName("");
            setClusterId(null);
            resetAttachment();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add depot. Please try again.",
                variant: "destructive",
            });
        },
    });

    const handleSubmit = () => {
        addDepotMutation.mutate({
            depot_code: code,
            depot_name: name,
            cluster_id: clusterId,
            attachment: attachment || "",
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add Depot
                    </DialogTitle>
                    <DialogDescription>
                        Enter the details for the new depot record. An approved-email attachment is required.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="depot-code" className="text-sm font-medium">
                                Code <span className="text-red-500">*</span>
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
                                Name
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
                        <Label htmlFor="depot-cluster" className="text-sm font-medium">
                            Cluster
                        </Label> <span className="text-red-500">*</span>
                        <Select value={clusterId || "none"} onValueChange={(value) => setClusterId(value === "none" ? null : value)}>
                            <SelectTrigger id="depot-cluster" className="mt-1.5">
                                <SelectValue placeholder="No cluster" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No cluster</SelectItem>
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
                            Approved Email Attachment <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">(Max 300KB)</span>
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
                                    {fileName || "Click to attach approved email (PDF/EML/MSG)"}
                                </span>
                            </label>
                        </div>
                        {fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">⚠ {fileSizeError}</p>
                        )}
                        {(!code || !name || !clusterId || !attachment) && !fileSizeError && (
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
                        disabled={!code || !name || !clusterId || !attachment || addDepotMutation.isPending || !!fileSizeError}
                    >
                        {addDepotMutation.isPending ? "Adding..." : "Add Depot"}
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
                <Button
                    size="sm"
                    className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg"
                    onClick={() => setIsAddOpen(true)}
                >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Add Depot</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>
            <DepotsTable data={depots} />
            <AddDepotDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
        </>
    );
}
