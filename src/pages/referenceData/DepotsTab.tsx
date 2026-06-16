import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";
import { Paperclip, Plus, Link2 } from "lucide-react";
import { useFileAttachmentHandler } from "./useFileAttachmentHandler";
import { useReferenceData, useAddDepotMutation, useMapDepotMutation, useAddEntityHandler, type DepotMaster } from "@/controllers/useReferenceData";
import { addDepotButton, addDepotDescription, addDepotTitle, addLabel, approvedMailLabel, clusterLabel, depotCode, depotNameLabel, fileAttachMessage, maxLabel, noCluster, noData, status, tableHeader, validationError } from "@/constants/depots-tab";
import { cancelButtonLabel } from "@/lib/constants";

type DepotsTableProps = Readonly<{ data: DepotMaster[] }>;
type AddDepotDialogProps = Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>;
type MapDepotDialogProps = Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>;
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
    const [clusterIds, setClusterIds] = useState<string[]>([]);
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
            setClusterIds([]);
            resetAttachment();
        },
        navigate,
    });

    const handleSubmit = async () => {
        try {
            await addDepotMutation.mutateAsync({
                depot_code: code,
                depot_name: name,
                cluster_ids: clusterIds,
                attachment: attachment || "",
            });
            handleSuccess();
        } catch (error) {
            handleError(error as Error);
        }
    };

    // Convert clusters to MultiSelect options
    const clusterOptions: MultiSelectOption[] = (clustersListAll || []).map((cluster: any) => ({
        value: cluster.cluster_id,
        label: cluster.cluster_name,
    }));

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
                        <MultiSelect
                            name="depot-cluster"
                            options={clusterOptions}
                            value={clusterIds}
                            onValueChange={setClusterIds}
                            placeholder={noCluster}
                            width="w-full"
                            className="mt-1.5"
                            maxDisplayCount={2}
                        />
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
                        {(!code || !name || clusterIds.length === 0 || !attachment) && !fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">{validationError}</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>{cancelButtonLabel}</Button>
                    <Button data-testid="submit-depot"
                        className="bg-[#00b0d7] hover:bg-[#0099b8] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={!code || !name || clusterIds.length === 0 || !attachment || addDepotMutation.isPending || !!fileSizeError}
                    >
                        {addDepotMutation.isPending ? addDepotButton?.pendingLabel : addDepotButton?.activeLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function MapDepotDialog({ open, onOpenChange }: MapDepotDialogProps) {
    const [depotId, setDepotId] = useState<string>("");
    const [clusterIds, setClusterIds] = useState<string[]>([]);
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const { clustersListAll, depots } = useReferenceData();
    const [, navigate] = useLocation();

    const mapDepotMutation = useMapDepotMutation();
    const { handleSuccess, handleError } = useAddEntityHandler({
        entityName: "Depot Mapping",
        onOpenChange,
        resetState: () => {
            setDepotId("");
            setClusterIds([]);
            resetAttachment();
        },
        navigate,
    });

    const handleSubmit = async () => {
        try {
            await mapDepotMutation.mutateAsync({
                depot_id: depotId,
                cluster_ids: clusterIds,
                attachment: attachment || "",
            });
            handleSuccess();
        } catch (error) {
            handleError(error as Error);
        }
    };

    // Convert clusters to MultiSelect options
    const clusterOptions: MultiSelectOption[] = (clustersListAll || []).map((cluster: any) => ({
        value: cluster.cluster_id,
        label: cluster.cluster_name,
    }));

    // Convert depots to Select options
    const depotOptions = (depots || []).map((depot: any) => ({
        value: depot.depot_id,
        label: `${depot.depot_code} - ${depot.depot_name || ""}`,
    }));

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Link2 className="h-5 w-5" />Map Depot to Cluster
                    </DialogTitle>
                    <DialogDescription>Select a depot and assign it to one or more clusters</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <Label htmlFor="map-depot" className="text-sm font-medium">{depotCode}</Label>
                        <span className="text-red-500">*</span>
                        <Select value={depotId || ""} onValueChange={setDepotId}>
                            <SelectTrigger id="map-depot" className="mt-1.5">
                                <SelectValue placeholder="Select depot" />
                            </SelectTrigger>
                            <SelectContent>
                                {depotOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="map-cluster" className="text-sm font-medium">{clusterLabel}</Label>
                        <span className="text-red-500">*</span>
                        <MultiSelect
                            name="map-cluster"
                            options={clusterOptions}
                            value={clusterIds}
                            onValueChange={setClusterIds}
                            placeholder={noCluster}
                            width="w-full"
                            className="mt-1.5"
                            maxDisplayCount={2}
                        />
                    </div>

                    <div>
                        <Label htmlFor="map-attachment" className="text-sm font-medium">
                            {approvedMailLabel} <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">{maxLabel}</span>
                        </Label>
                        <div className="mt-1.5 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                                id="map-attachment"
                                type="file"
                                accept=".pdf,.eml,.msg"
                                onChange={handleAttachmentChange}
                                className="hidden"
                            />
                            <label htmlFor="map-attachment" className="cursor-pointer flex flex-col items-center gap-2">
                                <Paperclip className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-600">
                                    {fileName || fileAttachMessage}
                                </span>
                            </label>
                        </div>
                        {fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">⚠ {fileSizeError}</p>
                        )}
                        {(!depotId || clusterIds.length === 0 || !attachment) && !fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">{validationError}</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>{cancelButtonLabel}</Button>
                    <Button data-testid="submit-map-depot"
                        className="bg-[#00b0d7] hover:bg-[#0099b8] disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={!depotId || clusterIds.length === 0 || !attachment || mapDepotMutation.isPending || !!fileSizeError}
                    >
                        {mapDepotMutation.isPending ? "Mapping..." : "Map Depot"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function DepotsTab({ depots }: DepotsTabProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);

    return (
        <>
            <div className="flex justify-start gap-2 mb-4">
                <Button size="sm" className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg" onClick={() => setIsAddOpen(true)} >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">{addDepotTitle}</span>
                    <span className="sm:hidden">{addLabel}</span>
                </Button>
                <Button size="sm" className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg" onClick={() => setIsMapOpen(true)} >
                    <Link2 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Map Depot</span>
                    <span className="sm:hidden">Map</span>
                </Button>
            </div>
            <DepotsTable data={depots} />
            <AddDepotDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
            <MapDepotDialog open={isMapOpen} onOpenChange={setIsMapOpen} />
        </>
    );
}
