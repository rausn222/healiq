import React, { useState } from "react";
import { useReferenceData, type ChannelMaster, type ClusterMaster, type DepotMaster, type NetworkChangeTypeMaster } from "@/controllers/useReferenceData";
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

export default function ReferenceDataPage() {
  return <ReferenceDataContent />;
}

export function ReferenceDataContent() {
  const {
    channels,
    clusters,
    depots,
    networkChangeTypes,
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
            <div className="border-b px-5 pt-4 pb-4 flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="channels">
                  <Radio className="h-4 w-4 mr-1.5" /> Channels
                </TabsTrigger>
                <TabsTrigger value="clusters">
                  <MapPin className="h-4 w-4 mr-1.5" /> Clusters
                </TabsTrigger>
                <TabsTrigger value="depots">
                  <Warehouse className="h-4 w-4 mr-1.5" /> Depots
                </TabsTrigger>
                <TabsTrigger value="networkChangeTypes">
                  <GitBranch className="h-4 w-4 mr-1.5" /> Change Types
                </TabsTrigger>
                <TabsTrigger value="mocData">
                  <Cog className="h-4 w-4 mr-1.5" /> Monthly Operating Cycle
                </TabsTrigger>
              </TabsList>

              {activeTab === "channels" && (
                <Button
                  size="sm"
                  className="bg-[#1f36c7] hover:bg-[#1629a0] text-white"
                  onClick={() => setIsAddChannelOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Channel
                </Button>
              )}
              {activeTab === "clusters" && (
                <Button
                  size="sm"
                  className="bg-[#1f36c7] hover:bg-[#1629a0] text-white"
                  onClick={() => setIsAddClusterOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Cluster
                </Button>
              )}
              {activeTab === "depots" && (
                <Button
                  size="sm"
                  className="bg-[#1f36c7] hover:bg-[#1629a0] text-white"
                  onClick={() => setIsAddDepotOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Depot
                </Button>
              )}
              {activeTab === "networkChangeTypes" && (
                <Button
                  size="sm"
                  className="bg-[#1f36c7] hover:bg-[#1629a0] text-white"
                  onClick={() => setIsAddChangeTypeOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Change Type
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
          </Tabs>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddChannelDialog open={isAddChannelOpen} onOpenChange={setIsAddChannelOpen} />
      <AddClusterDialog open={isAddClusterOpen} onOpenChange={setIsAddClusterOpen} />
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
      <CardContent className="flex items-center gap-4 p-5">
        <div className="bg-muted rounded-md p-3">{icon}</div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="h-7 w-10 mt-1" />
          ) : (
            <p className="text-2xl font-bold">{count}</p>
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

  const typeColor: Record<string, string> = {
    Core: "bg-blue-100 text-blue-800",
    Traditional: "bg-amber-100 text-amber-800",
    "Modern Trade": "bg-purple-100 text-purple-800",
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Parent</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((ch) => (
          <TableRow key={ch.id}>
            <TableCell className="font-mono font-medium">{ch.code}</TableCell>
            <TableCell>{ch.name ?? "—"}</TableCell>
            <TableCell>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${typeColor[ch.type] ?? ""}`}>
                {ch.type}
              </span>
            </TableCell>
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

/* ── Add Channel Dialog ─────────────────────────────────────── */

function AddChannelDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [parentChannel, setParentChannel] = useState("none");
  const [status, setStatus] = useState("Active");
  const [attachment, setAttachment] = useState<File | null>(null);

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
    }
  };

  const handleSubmit = () => {
    // TODO: Implement add channel logic
    console.log("Add Channel:", { code, name, type, parentChannel, status, attachment });
    onOpenChange(false);
    setCode("");
    setName("");
    setType("");
    setParentChannel("none");
    setStatus("Active");
    setAttachment(null);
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
                Name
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
            <Label htmlFor="type" className="text-sm font-medium">
              Type <span className="text-red-500">*</span>
            </Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="type" className="mt-1.5">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Core">Core</SelectItem>
                <SelectItem value="Traditional">Traditional</SelectItem>
                <SelectItem value="Modern Trade">Modern Trade</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="parent" className="text-sm font-medium">
              Parent Channel (optional)
            </Label>
            <Select value={parentChannel} onValueChange={setParentChannel}>
              <SelectTrigger id="parent" className="mt-1.5">
                <SelectValue placeholder="None (top-level)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (top-level)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="attachment" className="text-sm font-medium">
              Approved Email Attachment <span className="text-red-500">*</span>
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
                  {attachment ? attachment.name : "Click to attach approved email (PDF/EML/MSG)"}
                </span>
              </label>
            </div>
            <p className="text-xs text-orange-600 mt-2">Attachment is mandatory — submit blocked without it.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-[#00b0d7] hover:bg-[#0099b8]" onClick={handleSubmit}>
            Add Channel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Add Cluster Dialog ─────────────────────────────────────── */

function AddClusterDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [depotCount, setDepotCount] = useState("0");
  const [status, setStatus] = useState("Active");
  const [stateIds, setStateIds] = useState<string[]>([]);
  const [attachment, setAttachment] = useState<File | null>(null);

  const stateOptions = [
    { value: "AN", label: "Andaman and Nicobar" },
    { value: "AP", label: "Andhra Pradesh" },
    { value: "AR", label: "Arunachal Pradesh" },
    { value: "AS", label: "Assam" },
    { value: "BR", label: "Bihar" },
    { value: "CG", label: "Chhattisgarh" },
    { value: "CH", label: "Chandigarh" },
    { value: "DL", label: "Delhi" },
    { value: "GA", label: "Goa" },
    { value: "GJ", label: "Gujarat" },
    { value: "HR", label: "Haryana" },
    { value: "HP", label: "Himachal Pradesh" },
    { value: "JK", label: "Jammu & Kashmir" },
    { value: "JH", label: "Jharkhand" },
    { value: "KA", label: "Karnataka" },
    { value: "KL", label: "Kerala" },
    { value: "LA", label: "Ladakh" },
    { value: "LD", label: "Lakshadweep" },
    { value: "MP", label: "Madhya Pradesh" },
    { value: "MH", label: "Maharashtra" },
    { value: "MN", label: "Manipur" },
    { value: "ML", label: "Meghalaya" },
    { value: "MZ", label: "Mizoram" },
    { value: "NL", label: "Nagaland" },
    { value: "OD", label: "Odisha" },
    { value: "PB", label: "Punjab" },
    { value: "RJ", label: "Rajasthan" },
    { value: "SK", label: "Sikkim" },
    { value: "TN", label: "Tamil Nadu" },
    { value: "TR", label: "Tripura" },
    { value: "UP", label: "Uttar Pradesh" },
    { value: "UK", label: "Uttarakhand" },
    { value: "WB", label: "West Bengal" },
  ];

  const toggleStateId = (value: string) => {
    setStateIds((prev) =>
      prev.includes(value) ? prev.filter((id) => id !== value) : [...prev, value]
    );
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
    }
  };

  const handleSubmit = () => {
    // TODO: Implement add cluster logic
    console.log("Add Cluster:", { name, region, depotCount, status, stateIds, attachment });
    onOpenChange(false);
    setName("");
    setRegion("");
    setDepotCount("0");
    setStatus("Active");
    setStateIds([]);
    setAttachment(null);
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

          <div>
            <Label htmlFor="cluster-region" className="text-sm font-medium">
              State <span className="text-red-500">*</span>
            </Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger id="cluster-region" className="mt-1.5">
                <SelectValue placeholder="Select state..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="North">North</SelectItem>
                <SelectItem value="South">South</SelectItem>
                <SelectItem value="East">East</SelectItem>
                <SelectItem value="West">West</SelectItem>
                <SelectItem value="Central">Central</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">State IDs</Label>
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
              <PopoverContent className="w-56 p-0" align="start">
                <div className="max-h-60 overflow-y-auto p-4">
                  <div className="space-y-2">
                    {stateOptions.map((state) => (
                      <div key={state.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`state-${state.value}`}
                          checked={stateIds.includes(state.value)}
                          onCheckedChange={() => toggleStateId(state.value)}
                        />
                        <Label
                          htmlFor={`state-${state.value}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {state.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="cluster-attachment" className="text-sm font-medium">
              Approved Email Attachment <span className="text-red-500">*</span>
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
                  {attachment ? attachment.name : "Click to attach approved email (PDF/EML/MSG)"}
                </span>
              </label>
            </div>
            <p className="text-xs text-orange-600 mt-2">Attachment is mandatory — submit blocked without it.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-[#00b0d7] hover:bg-[#0099b8]" onClick={handleSubmit}>
            Add Cluster
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Add Depot Dialog ───────────────────────────────────────── */

function AddDepotDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [cluster, setCluster] = useState("none");
  const [status, setStatus] = useState("Active");
  const [attachment, setAttachment] = useState<File | null>(null);

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
    }
  };

  const handleSubmit = () => {
    // TODO: Implement add depot logic
    console.log("Add Depot:", { code, name, cluster, status, attachment });
    onOpenChange(false);
    setCode("");
    setName("");
    setCluster("none");
    setStatus("Active");
    setAttachment(null);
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
              </Label>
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
              Cluster (optional)
            </Label>
            <Select value={cluster} onValueChange={setCluster}>
              <SelectTrigger id="depot-cluster" className="mt-1.5">
                <SelectValue placeholder="No cluster" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No cluster</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="depot-attachment" className="text-sm font-medium">
              Approved Email Attachment <span className="text-red-500">*</span>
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
                  {attachment ? attachment.name : "Click to attach approved email (PDF/EML/MSG)"}
                </span>
              </label>
            </div>
            <p className="text-xs text-orange-600 mt-2">Attachment is mandatory — submit blocked without it.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-[#00b0d7] hover:bg-[#0099b8]" onClick={handleSubmit}>
            Add Depot
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Add Change Type Dialog ────────────────────────────────── */

function AddChangeTypeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("none");
  const [status, setStatus] = useState("Active");
  const [attachment, setAttachment] = useState<File | null>(null);

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
    }
  };

  const handleSubmit = () => {
    // TODO: Implement add change type logic
    console.log("Add Change Type:", { code, name, category, status, attachment });
    onOpenChange(false);
    setCode("");
    setName("");
    setCategory("none");
    setStatus("Active");
    setAttachment(null);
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
              Category (optional)
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="ct-category" className="mt-1.5">
                <SelectValue placeholder="No category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No category</SelectItem>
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
                  {attachment ? attachment.name : "Click to attach approved email (PDF/EML/MSG)"}
                </span>
              </label>
            </div>
            <p className="text-xs text-orange-600 mt-2">Attachment is mandatory — submit blocked without it.</p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-[#00b0d7] hover:bg-[#0099b8]" onClick={handleSubmit}>
            Add Change Type
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
