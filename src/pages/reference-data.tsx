import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useReferenceData, type ChannelMaster, type ClusterMaster, type DepotMaster, type NetworkChangeTypeMaster, type AuditLog } from "@/controllers/useReferenceData";
import { API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
import {
  Database,
  Radio,
  MapPin,
  Warehouse,
  GitBranch,
  Cog,
  Plus,
  Paperclip,
  ChevronDown,
} from "lucide-react";

/* ── Custom Hook for File Attachment Handling ─────────────────────────────────────────── */

function useFileAttachmentHandler() {
  const [attachment, setAttachment] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeError, setFileSizeError] = useState<string | null>(null);
  const MAX_FILE_SIZE = 300 * 1024; // 300KB in bytes

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileSizeError(null);

    if (file) {
      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        setFileSizeError(`File size exceeds 300KB limit. File size: ${(file.size / 1024).toFixed(2)}KB`);
        setAttachment(null);
        setFileName(null);
        return;
      }

      setFileName(file.name);
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64File = reader.result as string;
        setAttachment(base64File.split(",")[1]);
      };
    }
  };

  const resetAttachment = () => {
    setAttachment(null);
    setFileName(null);
    setFileSizeError(null);
  };

  return { attachment, fileName, fileSizeError, handleAttachmentChange, setAttachment, resetAttachment };
}

export default function ReferenceDataPage() {
  return <ReferenceDataContent />;
}

export function ReferenceDataContent() {
  const {
    channels,
    clusters,
    depots,
    networkChangeTypes,
    auditLogs,
    isLoading,
  } = useReferenceData();

  const [activeTab, setActiveTab] = useState("channels");
  const [isAddChannelOpen, setIsAddChannelOpen] = useState(false);
  const [isAddClusterOpen, setIsAddClusterOpen] = useState(false);
  const [isAddDepotOpen, setIsAddDepotOpen] = useState(false);
  const [isAddChangeTypeOpen, setIsAddChangeTypeOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
            <Database className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Reference Data</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Master data for Channels, Clusters &amp; Depots — fetched via Saga orchestration
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <SummaryCard
          icon={<Radio className="h-5 w-5 text-[#1f36c7]" />}
          title="Channels"
          count={channels.length}
          loading={isLoading}
        />
        <SummaryCard
          icon={<MapPin className="h-5 w-5 text-[#0d8ecf]" />}
          title="Clusters"
          count={clusters.length}
          loading={isLoading}
        />
        <SummaryCard
          icon={<Warehouse className="h-5 w-5 text-[#00b0d7]" />}
          title="Depots"
          count={depots.length}
          loading={isLoading}
        />
        <SummaryCard
          icon={<GitBranch className="h-5 w-5 text-[#6366f1]" />}
          title="Change Types"
          count={networkChangeTypes.length}
          loading={isLoading}
        />
      </div>

      {/* Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="border-b px-5 pt-4 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="overflow-x-auto">
                <TabsList className="inline-flex whitespace-nowrap">
                  <TabsTrigger value="channels" className="text-xs sm:text-sm">
                    <Radio className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Channels</span>
                  </TabsTrigger>
                  <TabsTrigger value="clusters" className="text-xs sm:text-sm">
                    <MapPin className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Clusters</span>
                  </TabsTrigger>
                  <TabsTrigger value="depots" className="text-xs sm:text-sm">
                    <Warehouse className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Depots</span>
                  </TabsTrigger>
                  <TabsTrigger value="networkChangeTypes" className="text-xs sm:text-sm">
                    <GitBranch className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Change Types</span>
                  </TabsTrigger>
                  <TabsTrigger value="mocData" className="text-xs sm:text-sm">
                    <Cog className="h-4 w-4 mr-1" /> <span className="hidden lg:inline">Monthly Operating Cycle</span><span className="lg:hidden">MOC</span>
                  </TabsTrigger>
                  <TabsTrigger value="auditLog" className="text-xs sm:text-sm">
                    <Radio className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Audit Log</span><span className="sm:hidden">Audit</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              {activeTab === "channels" && (
                <Button
                  size="sm"
                  className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg w-full md:w-auto"
                  onClick={() => setIsAddChannelOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Add Channel</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              )}
              {activeTab === "clusters" && (
                <Button
                  size="sm"
                  className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg w-full md:w-auto"
                  onClick={() => setIsAddClusterOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Add Cluster</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              )}
              {activeTab === "depots" && (
                <Button
                  size="sm"
                  className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg w-full md:w-auto"
                  onClick={() => setIsAddDepotOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Add Depot</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              )}
              {activeTab === "networkChangeTypes" && (
                <Button
                  size="sm"
                  className="bg-[#00b0d7] hover:bg-[#0099b8] text-white font-semibold rounded-lg w-full md:w-auto"
                  onClick={() => setIsAddChangeTypeOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Add Change Type</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              )}
            </div>

            <TabsContent value="channels" className="p-5 mt-0">
              {isLoading ? <TableSkeleton /> : <ChannelsTable data={channels} />}
            </TabsContent>
            <TabsContent value="clusters" className="p-5 mt-0">
              {isLoading ? <TableSkeleton /> : <ClustersTable data={clusters} />}
            </TabsContent>
            <TabsContent value="depots" className="p-5 mt-0">
              {isLoading ? <TableSkeleton /> : <DepotsTable data={depots} />}
            </TabsContent>
            <TabsContent value="networkChangeTypes" className="p-5 mt-0">
              {isLoading ? <TableSkeleton /> : <NetworkChangeTypesTable data={networkChangeTypes} />}
            </TabsContent>
            <TabsContent value="mocData" className="p-5 mt-0">
              <MOCDataTable />
            </TabsContent>
            <TabsContent value="auditLog" className="p-5 mt-0">
              {isLoading ? <TableSkeleton /> : <AuditLogsTable data={auditLogs} />}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddChannelDialog open={isAddChannelOpen} onOpenChange={setIsAddChannelOpen} channels={channels} />
      <AddClusterDialog open={isAddClusterOpen} onOpenChange={setIsAddClusterOpen} depots={depots} />
      <AddDepotDialog open={isAddDepotOpen} onOpenChange={setIsAddDepotOpen} />
      <AddChangeTypeDialog open={isAddChangeTypeOpen} onOpenChange={setIsAddChangeTypeOpen} />
    </div>
  );
}

/* ── Sub-components ───────────────────────────────────────────── */

function SummaryCard({
  icon,
  title,
  count,
  loading,
}: Readonly<{
  icon: React.ReactNode;
  title: string;
  count: number;
  loading: boolean;
}>) {
  return (
    <Card>
      <CardContent className="flex items-center gap-2 sm:gap-4 p-3 sm:p-5">
        <div className="bg-muted rounded-md p-2 sm:p-3 flex-shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-muted-foreground truncate">{title}</p>
          {loading ? (
            <Skeleton className="h-6 sm:h-7 w-8 sm:w-10 mt-1" />
          ) : (
            <p className="text-lg sm:text-2xl font-bold truncate">{count}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

function ActiveBadge({ active }: { active: boolean }) {
  return active ? (
    <Badge variant="default" className="bg-green-600">Active</Badge>
  ) : (
    <Badge variant="secondary">Inactive</Badge>
  );
}

/* ── Channels Table ─────────────────────────────────────────── */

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

/* ── Clusters Table ─────────────────────────────────────────── */

function ClustersTable({ data }: Readonly<{ data: ClusterMaster[] }>) {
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

/* ── Depots Table ───────────────────────────────────────────── */

function DepotsTable({ data }: Readonly<{ data: DepotMaster[] }>) {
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

/* ── Network Change Types Table ─────────────────────────────── */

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

/* ──Monthly Operating Cycle (MOC) Data Table ─────────────────────────────────────────── */

function MOCDataTable() {
  const mocData = [
    { mocNo: 1, mocStart: "21-Dec", mocEnd: "20-Jan" },
    { mocNo: 2, mocStart: "21-Jan", mocEnd: "20-Feb" },
    { mocNo: 3, mocStart: "21-Feb", mocEnd: "20-Mar" },
    { mocNo: 4, mocStart: "21-Mar", mocEnd: "20-Apr" },
    { mocNo: 5, mocStart: "21-Apr", mocEnd: "20-May" },
    { mocNo: 6, mocStart: "21-May", mocEnd: "20-Jun" },
    { mocNo: 7, mocStart: "21-Jun", mocEnd: "20-Jul" },
    { mocNo: 8, mocStart: "21-Jul", mocEnd: "20-Aug" },
    { mocNo: 9, mocStart: "21-Aug", mocEnd: "20-Sep" },
    { mocNo: 10, mocStart: "21-Sep", mocEnd: "20-Oct" },
    { mocNo: 11, mocStart: "21-Oct", mocEnd: "20-Nov" },
    { mocNo: 12, mocStart: "21-Nov", mocEnd: "20-Dec" },
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>MOC No.</TableHead>
          <TableHead>MOC Start</TableHead>
          <TableHead>MOC End</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {mocData.map((moc) => (
          <TableRow key={moc.mocNo}>
            <TableCell className="font-medium">MOC {moc.mocNo}</TableCell>
            <TableCell>{moc.mocStart}</TableCell>
            <TableCell>{moc.mocEnd}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ── Audit Logs Table ─────────────────────────────────────────── */

function AuditLogsTable({ data }: Readonly<{ data: AuditLog[] }>) {
  if (!data.length) return <p className="text-muted-foreground text-sm">No audit logs found.</p>;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Entity</TableHead>
          <TableHead>Code / Name</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Old Status</TableHead>
          <TableHead>New Status</TableHead>
          <TableHead>Changed By</TableHead>
          <TableHead>Attachment</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="text-sm">{formatDate(log.created_at)}</TableCell>
            <TableCell className="font-medium text-sm">{log.entity}</TableCell>
            <TableCell className="font-mono text-sm">{log.name}</TableCell>
            <TableCell className="text-sm">{log.action}</TableCell>
            <TableCell className="text-sm">
              {log.old_status === "-" ? "—" : (
                <Badge variant="secondary">{log.old_status}</Badge>
              )}
            </TableCell>
            <TableCell className="text-sm">
              {log.new_status === "-" ? "—" : (
                <Badge variant="default" className="bg-green-600">{log.new_status}</Badge>
              )}
            </TableCell>
            <TableCell className="text-sm">{log.changed_by}</TableCell>
            <TableCell className="text-sm">
              {log.attachment_link ? (
                <a
                  href={log.attachment_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline truncate max-w-xs inline-block"
                >
                  <Paperclip className="h-4 w-4 inline mr-1" />
                  {log.attachment_link.split("/").pop()?.substring(0, 20) || "view"}
                </a>
              ) : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ── Add Channel Dialog ─────────────────────────────────────── */

function AddChannelDialog({ open, onOpenChange, channels }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; channels: ChannelMaster[] }>) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [parentChannelId, setParentChannelId] = useState<string | null>(null);
  const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

/* ── Add Cluster Dialog ─────────────────────────────────────── */

function AddClusterDialog({ open, onOpenChange, depots }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void; depots: DepotMaster[] }>) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [depotIds, setDepotIds] = useState<string[]>([]);
  const [stateIds, setStateIds] = useState<string[]>([]);
  const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

/* ── Add Depot Dialog ───────────────────────────────────────── */

function AddDepotDialog({ open, onOpenChange }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [clusterId, setClusterId] = useState<string | null>(null);
  const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: clustersData } = useQuery({
    queryKey: [`${API_BASE}/api/v1/master-data/clusters`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/clusters`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return json.data || [];
    },
    enabled: open,
    staleTime: Infinity,
  });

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
                {clustersData?.map((cluster: any) => (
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

/* ── Add Change Type Dialog ────────────────────────────────── */

function AddChangeTypeDialog({ open, onOpenChange }: Readonly<{ open: boolean; onOpenChange: (open: boolean) => void }>) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const { attachment, fileName, fileSizeError, handleAttachmentChange, resetAttachment } = useFileAttachmentHandler();
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

        <div>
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
