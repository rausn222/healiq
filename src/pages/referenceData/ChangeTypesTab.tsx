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
import type { NetworkChangeTypeMaster } from "@/controllers/useReferenceData";

function ActiveBadge({ active }: { active: boolean }) {
    return active ? (
        <Badge variant="default" className="bg-green-600">Active</Badge>
    ) : (
        <Badge variant="secondary">Inactive</Badge>
    );
}

function NetworkChangeTypesTable({ data }: Readonly<{ data: NetworkChangeTypeMaster[] }>) {
    if (!data.length) return <p className="text-muted-foreground text-sm">No network change types found.</p>;

    const categoryColor: Record<string, string> = {
        Promotion: "bg-pink-100 text-pink-800",
        Relaunch: "bg-violet-100 text-violet-800",
        Launch: "bg-emerald-100 text-emerald-800",
        Other: "bg-gray-100 text-gray-800",
    };

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.map((nct) => (
                    <TableRow key={nct.network_type_id}>
                        <TableCell className="font-mono font-medium">{nct.network_type_code}</TableCell>
                        <TableCell>{nct.network_type_name}</TableCell>
                        <TableCell>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${categoryColor[nct.category ?? ""] ?? categoryColor.Other}`}>
                                {nct.category ?? "—"}
                            </span>
                        </TableCell>
                        <TableCell><ActiveBadge active={nct.is_active} /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function AddChangeTypeDialog({ open, onOpenChange }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [, navigate] = useLocation();

    const addChangeTypeMutation = useMutation({
        mutationFn: async (data: { network_type_code: string; network_type_name: string; category?: string; attachment: string }) => {
            const res = await fetch(`${API_BASE}/api/v1/master-data/network-types`, {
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
                        title: "Add change type failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    });
                    navigate("/");
                    onOpenChange(false);
                    throw new Error("Unauthorized");
                }
                throw new Error("Failed to add change type");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/network-types`] });
            toast({
                title: "Success",
                description: `Change Type "${code}" has been added successfully.`,
                variant: "default",
                className: "bg-emerald-400 text-white border-emerald-500"
            });
            onOpenChange(false);
            setCode("");
            setName("");
            setCategory("");
            resetAttachment();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add change type. Please try again.",
                variant: "destructive",
            });
        },
    });

    const handleSubmit = () => {
        addChangeTypeMutation.mutate({
            network_type_code: code,
            network_type_name: name,
            category: category,
            attachment: attachment || "",
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add Network Change Type
                    </DialogTitle>
                    <DialogDescription>
                        Enter the details for the new network change type record. An approved-email attachment is required.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <Label htmlFor="ct-code" className="text-sm font-medium">
                            Code <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="ct-code"
                            placeholder="e.g. PROMO"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="mt-1.5"
                        />
                    </div>

                    <div>
                        <Label htmlFor="ct-name" className="text-sm font-medium">
                            Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="ct-name"
                            placeholder="e.g. Price Promotion"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1.5"
                        />
                    </div>

                    <div>
                        <Label htmlFor="ct-category" className="text-sm font-medium">
                            Category <span className="text-red-500">*</span>
                        </Label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger id="ct-category" className="mt-1.5">
                                <SelectValue placeholder="Select a category..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Launch">Launch</SelectItem>
                                <SelectItem value="Relaunch">Relaunch</SelectItem>
                                <SelectItem value="Promotion">Promotion</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="ct-attachment" className="text-sm font-medium">
                            Approved Email Attachment <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">(Max 300KB)</span>
                        </Label>
                        <div className="mt-1.5 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                                id="ct-attachment"
                                type="file"
                                accept=".pdf,.eml,.msg"
                                onChange={handleAttachmentChange}
                                className="hidden"
                            />
                            <label htmlFor="ct-attachment" className="cursor-pointer flex flex-col items-center gap-2">
                                <Paperclip className="h-5 w-5 text-gray-400" />
                                <span className="text-sm text-gray-600">
                                    {fileName || "Click to attach approved email (PDF/EML/MSG)"}
                                </span>
                            </label>
                        </div>
                        {fileSizeError && (
                            <p className="text-xs text-red-600 mt-2">⚠ {fileSizeError}</p>
                        )}
                        {(!code || !name || !category || !attachment) && !fileSizeError && (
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
                        disabled={!code || !name || category === "" || !attachment || addChangeTypeMutation.isPending || !!fileSizeError}
                    >
                        {addChangeTypeMutation.isPending ? "Adding..." : "Add Change Type"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ChangeTypesTab({ changeTypes }: Readonly<{ changeTypes: NetworkChangeTypeMaster[] }>) {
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
                    <span className="hidden sm:inline">Add Change Type</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>
            <NetworkChangeTypesTable data={changeTypes} />
            <AddChangeTypeDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
        </>
    );
}
