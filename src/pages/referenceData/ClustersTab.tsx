import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient"; import { useLocation } from "wouter"; import {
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
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Paperclip, Plus, ChevronDown } from "lucide-react";
import { useFileAttachmentHandler } from "./useFileAttachmentHandler";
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
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [, navigate] = useLocation();

    const { data: statesData, isLoading: isLoadingStates } = useQuery({
        queryKey: [`${API_BASE}/api/v1/master-data/states`],
        queryFn: async () => {
            const res = await fetch(`${API_BASE}/api/v1/master-data/states`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
                },
            });
            const json = await res.json();
            if (json.success && json.data) {
                return json.data.map((state: any) => ({
                    value: state.region_code,
                    label: state.region_name,
                }));
            }
            return [];
        },
        enabled: open,
        staleTime: Infinity,
    });

    const addClusterMutation = useMutation({
        mutationFn: async (data: { cluster_code: string; cluster_name: string; state_codes: string[]; depot_codes: string[]; attachment: string }) => {
            const res = await fetch(`${API_BASE}/api/v1/master-data/clusters`, {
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
                        title: "Add cluster failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    });
                    navigate("/");
                    onOpenChange(false);
                    throw new Error("Unauthorized");
                }
                throw new Error("Failed to add cluster");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/clusters`] });
            toast({
                title: "Success",
                description: `Cluster "${code}" has been added successfully.`,
                variant: "default",
                className: "bg-emerald-400 text-white border-emerald-500"
            });
            onOpenChange(false);
            setCode("");
            setName("");
            setDepotIds([]);
            setStateIds([]);
            resetAttachment();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add cluster. Please try again.",
                variant: "destructive",
            });
        },
    });

    const stateOptions = statesData || [];

    const toggleDepotId = (value: string) => {
        setDepotIds((prev) =>
            prev.includes(value) ? prev.filter((id) => id !== value) : [...prev, value]
        );
    };

    const toggleStateId = (value: string) => {
        setStateIds((prev) =>
            prev.includes(value) ? prev.filter((id) => id !== value) : [...prev, value]
        );
    };

    const handleSubmit = () => {
        addClusterMutation.mutate({
            cluster_code: code,
            cluster_name: name,
            state_codes: stateIds,
            depot_codes: depotIds,
            attachment: attachment || "",
        });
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
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="cluster-code" className="text-sm font-medium">
                                Code <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="cluster-code"
                                placeholder="e.g. MH-W"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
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
                        <Label className="text-sm font-medium">Depots (optional)</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full mt-1.5 justify-between text-left font-normal"
                                >
                                    <span className="text-gray-600">
                                        {depotIds.length === 0
                                            ? "Select depots..."
                                            : `${depotIds.length} depot(s) selected`}
                                    </span>
                                    <ChevronDown className="h-4 w-4 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-4 z-[9999] pointer-events-auto" side="bottom" sideOffset={4}>
                                <div className="max-h-64 overflow-y-auto">
                                    <div className="space-y-3">
                                        {depots.map((depot) => (
                                            <div key={depot.depot_id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`depot-${depot.depot_id}`}
                                                    checked={depotIds.includes(String(depot.depot_id))}
                                                    onCheckedChange={() => toggleDepotId(String(depot.depot_id))}
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                                <Label
                                                    htmlFor={`depot-${depot.depot_id}`}
                                                    className="text-sm font-normal cursor-pointer flex-1"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleDepotId(String(depot.depot_id));
                                                    }}
                                                >
                                                    {depot.depot_code}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div>
                        <Label className="text-sm font-medium">States (optional)</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full mt-1.5 justify-between text-left font-normal"
                                >
                                    <span className="text-gray-600">
                                        {stateIds.length === 0
                                            ? "Select states..."
                                            : `${stateIds.length} state(s) selected`}
                                    </span>
                                    <ChevronDown className="h-4 w-4 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-4 z-[9999] pointer-events-auto" side="bottom" sideOffset={4}>
                                <div className="max-h-64 overflow-y-auto">
                                    {isLoadingStates || stateOptions.length === 0 ? (
                                        <div className="text-center text-sm text-gray-500">{isLoadingStates ? "Loading states..." : "No states available"}</div>
                                    ) : (
                                        <div className="space-y-3">
                                            {stateOptions.map((state: { value: string; label: string }) => (
                                                <div key={state.value} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={`state-${state.value}`}
                                                        checked={stateIds.includes(state.value)}
                                                        onCheckedChange={() => toggleStateId(state.value)}
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                    <Label
                                                        htmlFor={`state-${state.value}`}
                                                        className="text-sm font-normal cursor-pointer flex-1"
                                                    >
                                                        {state.label}
                                                    </Label>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </PopoverContent>
                        </Popover>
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
