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
import type { ChannelMaster } from "@/controllers/useReferenceData";

function ActiveBadge({ active }: { active: boolean }) {
    return active ? (
        <Badge variant="default" className="bg-green-600">Active</Badge>
    ) : (
        <Badge variant="secondary">Inactive</Badge>
    );
}

function ChannelsTable({ data }: Readonly<{ data: ChannelMaster[] }>) {
    if (!data.length) return <p className="text-muted-foreground text-sm">No channels found.</p>;

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.map((ch) => (
                    <TableRow key={ch.id}>
                        <TableCell className="font-mono font-medium">{ch.code}</TableCell>
                        <TableCell>{ch.name ?? "—"}</TableCell>
                        <TableCell>{ch.parentCode ?? "—"}</TableCell>
                        <TableCell><ActiveBadge active={ch.isActive} /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function AddChannelDialog({ open, onOpenChange, channels }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; channels: ChannelMaster[] }>) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [parentChannelId, setParentChannelId] = useState<string | null>(null);
    const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [, navigate] = useLocation();

    const addChannelMutation = useMutation({
        mutationFn: async (data: { channel_code: string; channel_name: string; parent_id?: string | null; attachment: string }) => {
            const res = await fetch(`${API_BASE}/api/v1/master-data/channels`, {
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
                        title: "Add channel failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    });
                    navigate("/");
                    onOpenChange(false);
                    throw new Error("Unauthorized");
                }
                throw new Error("Failed to add channel");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/channels`] });
            toast({
                title: "Success",
                description: `Channel "${code}" has been added successfully.`,
                variant: "default",
                className: "bg-emerald-400 text-white border-emerald-500"
            });
            onOpenChange(false);
            setCode("");
            setName("");
            setParentChannelId(null);
            resetAttachment();
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to add channel. Please try again.",
                variant: "destructive",
            });
        },
    });

    const handleSubmit = () => {
        addChannelMutation.mutate({
            channel_code: code,
            channel_name: name,
            parent_id: parentChannelId,
            attachment: attachment || "",
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add Channel
                    </DialogTitle>
                    <DialogDescription>
                        Enter the details for the new channel record. An approved-email attachment is required.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="code" className="text-sm font-medium">
                                Code <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="code"
                                placeholder="e.g. GT"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
                        <div>
                            <Label htmlFor="name" className="text-sm font-medium">
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                placeholder="Channel name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="parent" className="text-sm font-medium">
                            Parent Channel (optional)
                        </Label>
                        <Select value={parentChannelId || "none"} onValueChange={(value) => setParentChannelId(value === "none" ? null : value)}>
                            <SelectTrigger id="parent" className="mt-1.5">
                                <SelectValue placeholder="None (top-level)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">None (top-level)</SelectItem>
                                {channels.filter((ch) => !ch.parentCode).map((ch) => (
                                    <SelectItem key={ch.id} value={ch.id}>
                                        {ch.code}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="attachment" className="text-sm font-medium">
                            Approved Email Attachment <span className="text-red-500">*</span>
                            <span className="text-xs text-gray-500 ml-2">(Max 300KB)</span>
                        </Label>
                        <div className="mt-1.5 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                                id="attachment"
                                type="file"
                                accept=".pdf,.eml,.msg"
                                onChange={handleAttachmentChange}
                                className="hidden"
                            />
                            <label htmlFor="attachment" className="cursor-pointer flex flex-col items-center gap-2">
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
                        disabled={!code || !name || !attachment || addChannelMutation.isPending || !!fileSizeError}
                    >
                        {addChannelMutation.isPending ? "Adding..." : "Add Channel"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function ChannelsTab({ channels }: Readonly<{ channels: ChannelMaster[] }>) {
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
                    <span className="hidden sm:inline">Add Channel</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>
            <ChannelsTable data={channels} />
            <AddChannelDialog open={isAddOpen} onOpenChange={setIsAddOpen} channels={channels} />
        </>
    );
}
