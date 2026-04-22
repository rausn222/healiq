import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusFlow } from "@/components/status-flow";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Loader2, Check } from "lucide-react";
import type { NetworkEntry } from "@shared/schema";
import { useReferenceData } from "@/controllers/useReferenceData";
import { useAuditLogs } from "@/controllers/useAuditLogs";

interface EntryDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: NetworkEntry | null;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function getStatusVariant(status: string | null): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "Active": return "default";
    case "Draft": return "secondary";
    case "Production Started": return "outline";
    case "Pricing Updated": return "outline";
    case "FTR Approved": return "default";
    case "Stock Movement Initiated": return "default";
    case "Network transition complete": return "default";
    default: return "secondary";
  }
}

function getActionDescription(type: string, action: string): string {
  const descriptions: Record<string, string> = {
    sourcing_matrix_depot_added: "added Depot to Sourcing Matrix",
    sourcing_matrix_depot_removed: "removed Depot from Sourcing Matrix",
    distribution_channel_added: "added Distribution Channel",
    distribution_channel_removed: "removed Distribution Channel",
    distribution_depot_added: "added Distribution Depot",
    distribution_depot_removed: "removed Distribution Depot",
    sourcing_matrix: "updated the Sourcing Matrix",
    distribution: "updated the Distribution",
    end_date: "changed the End Date",
    start_date: "changed the Start Date",
    network_change_date: "changed the Network Change Date",
    status: "changed the Status",
    assigned_person_email: "changed the Assigned Person",
    assigned_person: "changed the Assigned Person",
  };
  return descriptions[type] || action || type;
}

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (days > 7) {
    const options = {
      day: "numeric" as const,
      month: "short" as const,
    } as any;
    if (date.getFullYear() !== now.getFullYear()) {
      options.year = "numeric";
    }
    return date.toLocaleDateString("en-GB", options);
  }
  if (days > 0) return days === 1 ? "yesterday" : `${days} days ago`;
  if (hours > 0) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  if (minutes > 0) return minutes === 1 ? "a minute ago" : `${minutes} minutes ago`;
  return "just now";
}

function processDepotsForDistribution(dist: any, depots: any[]): string[] {
  const depotCodes: string[] = [];
  if (dist.depots && Array.isArray(dist.depots)) {
    dist.depots.forEach((depot: any) => {
      const depotObj = depots.find((d: any) => d.depot_id === depot.depot_id);
      if (depotObj) {
        depotCodes.push(depotObj.depot_code);
      }
    });
  }
  return depotCodes;
}

function processChannelsForDistribution(dist: any, channels: any[], channelCodesSet: Set<string>): Set<string> {
  const clusterChannels = new Set<string>();
  if (dist.channels && Array.isArray(dist.channels)) {
    dist.channels.forEach((ch: any) => {
      const channelObj = channels.find((c: any) => c.id === ch.channel_id);
      if (channelObj) {
        clusterChannels.add(channelObj.code);
        channelCodesSet.add(channelObj.code);
      }
    });
  }
  return clusterChannels;
}

function processDistributionData(distribution: any[], clusters: any[], depots: any[], channels: any[]) {
  const clusterMap = new Map<number, any>();
  const channelCodesSet = new Set<string>();
  const channelsByCluster = new Map<number, Set<string>>();
  const depotsByCluster = new Map<number, string[]>();

  distribution.forEach((dist: any) => {
    const clusterId = dist.cluster_id;
    const clusterObj = clusters.find((c: any) => c.cluster_id === clusterId);
    if (clusterObj) {
      clusterMap.set(clusterId, clusterObj);
    }

    const depotCodes = processDepotsForDistribution(dist, depots);
    if (depotCodes.length > 0) {
      depotsByCluster.set(clusterId, depotCodes);
    }

    const clusterChannels = processChannelsForDistribution(dist, channels, channelCodesSet);
    if (clusterChannels.size > 0) {
      channelsByCluster.set(clusterId, clusterChannels);
    }
  });

  return { clusterMap, channelCodesSet, channelsByCluster, depotsByCluster };
}

function sortChannelCodes(codes: Set<string>, mtSubChannels: any[], topChannels: any[]): string[] {
  const mtSubCodes = mtSubChannels.map(c => c.code);
  const topChannelCodes = topChannels.map(c => c.code);

  return Array.from(codes).sort((a, b) => {
    const aIsMt = mtSubCodes.includes(a);
    const bIsMt = mtSubCodes.includes(b);
    if (aIsMt !== bIsMt) return aIsMt ? 1 : -1;
    if (aIsMt) {
      return mtSubCodes.indexOf(a) - mtSubCodes.indexOf(b);
    }
    return topChannelCodes.indexOf(a) - topChannelCodes.indexOf(b);
  });
}

function buildSourcingMatrixMaps(clusters: any[], depots: any[]) {
  const clusterMap = new Map<number, string>();
  const depotMap = new Map<number, string>();

  clusters.forEach((c: any) => {
    clusterMap.set(c.cluster_id, c.cluster_name);
  });

  depots.forEach((d: any) => {
    depotMap.set(d.depot_id, d.depot_code);
  });

  return { clusterMap, depotMap };
}

function processSourcingMatrixItem(item: any, clusterMap: Map<number, string>, depotMap: Map<number, string>) {
  const clusterId = item.cluster_id;
  const clusterName = clusterMap.get(clusterId) || `Cluster ${clusterId}`;
  const depotIds = item.depots?.map((d: any) => d.depot_id) || [];
  const depotCodes = depotIds.map((id: number) => depotMap.get(id) || `-`);
  return { clusterName, depotCodes };
}

export function EntryDetailDialog({ open, onOpenChange, entry }: Readonly<EntryDetailDialogProps>) {
  const [activeTab, setActiveTab] = useState("info");
  const { networkChangeTypes, clusters, mtSubChannels, topChannels, channels, depots } = useReferenceData();
  const { auditLogs, isLoading: auditLoading } = useAuditLogs(entry?.id || undefined);


  if (!entry) return null;

  // Function to determine Centralized vs Decentralized
  const determineSourcingType = (): string | null => {
    const sourcingMatrixData = (entry as any)?.sourcingMatrix;
    const distribution = (entry.distribution as any[]) || [];

    // If no sourcing matrix data or distribution, return null
    if (!sourcingMatrixData || !Array.isArray(sourcingMatrixData) || sourcingMatrixData.length === 0) {
      return null;
    }

    if (!distribution || distribution.length === 0) {
      return null;
    }

    // Get all selected depot IDs from distribution
    const distributionDepotIds = new Set<number>();
    distribution.forEach((dist: any) => {
      dist.depots?.forEach((depot: any) => {
        distributionDepotIds.add(depot.depot_id);
      });
    });

    // Get all selected depot IDs from sourcing matrix
    const sourcingMatrixDepotIds = new Set<number>();
    sourcingMatrixData.forEach((item: any) => {
      item.depots?.forEach((d: any) => {
        sourcingMatrixDepotIds.add(d.depot_id);
      });
    });

    // If all depots from distribution are in sourcing matrix, it's Decentralized; otherwise, Centralized
    if (distributionDepotIds.size === 0) {
      return null;
    }

    const allDistributionDepotsInSourcing = Array.from(distributionDepotIds).every(id => sourcingMatrixDepotIds.has(id));
    return allDistributionDepotsInSourcing ? "Decentralized" : "Centralized";
  };

  // Get the full name for the network change type code
  const networkChangeTypeName = networkChangeTypes.find((nct: any) => nct.code === entry.typeOfNetwork)?.name || entry.typeOfNetwork;

  const computedYear = entry.cbuCreatedDate ? new Date(entry.cbuCreatedDate).getFullYear() : "-";

  function renderAuditContent() {
    if (auditLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    if (auditLogs.length === 0) {
      return (
        <p className="text-center text-muted-foreground py-8">
          No audit logs available
        </p>
      );
    }

    return (
      <div className="space-y-6">
        {auditLogs.map((log) => (
          <div key={log.timestamp} className="border-b pb-6 last:border-b-0">
            {/* Header with user info and timestamp */}
            <div className="flex gap-4 mb-4">
              <div className="h-10 w-10 flex-shrink-0 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                {log.owner === "system"
                  ? "SYS"
                  : log.owner.split("@")[0].split(".").map((p) => p[0]?.toUpperCase()).join("").slice(0, 2)
                }
              </div>

              <div className="flex-1">
                <p className="font-semibold text-sm">
                  {log.owner === "system" ? "System" : log.owner.split("@")[0]}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getRelativeTime(log.timestamp)}
                </p>
              </div>
            </div>

            {/* Changes list */}
            <div className="ml-14 space-y-3">
              {log.changes.map((change: any) => (
                <div key={`${log.timestamp}-${change.audit_id}`} className="space-y-2">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {getActionDescription(change.type, "")}
                  </p>

                  {(change.old_value || change.new_value) && renderChangeDetails(change)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  function renderChangeDetails(change: any) {
    if (change.type.includes("added")) {
      return (
        <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded text-sm border border-green-200 dark:border-green-900/30">
          <p className="text-xs text-green-700 dark:text-green-400 mb-2">Added:</p>
          <div className="text-green-700 dark:text-green-400 text-xs">
            {renderPresentableValue(change.new_value)}
          </div>
        </div>
      );
    }
    if (change.type.includes("removed")) {
      return (
        <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded text-sm border border-red-200 dark:border-red-900/30">
          <p className="text-xs text-red-700 dark:text-red-400 mb-2">Removed:</p>
          <div className="text-red-700 dark:text-red-400 text-xs">
            {renderPresentableValue(change.old_value)}
          </div>
        </div>
      );
    }
    else {
      return (
        <div className="bg-gray-50 dark:bg-gray-900/30 p-3 rounded text-sm space-y-3">
          <div className="flex gap-4">
            <div className="flex-1">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-semibold">From:</p>
              <div className="text-gray-600 dark:text-gray-400 text-xs">
                {renderPresentableValue(change.old_value)}
              </div>
            </div>
            <div className="text-gray-400 text-lg flex-shrink-0 mt-4">→</div>
            <div className="flex-1">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-semibold">To:</p>
              <div className="text-gray-600 dark:text-gray-400 text-xs">
                {renderPresentableValue(change.new_value)}
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  function renderPresentableValue(value: any): React.ReactNode {
    if (value === null || value === undefined) {
      return "—";
    }

    // Try to parse as JSON if it looks like JSON
    if (typeof value === "string" && (value.startsWith("[") || value.startsWith("{"))) {
      try {
        const parsed = JSON.parse(value);

        // Handle distribution data
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].cluster && parsed[0].channels) {
          return (
            <div className="space-y-2">
              {parsed.map((item: any, idx: number) => (
                <div key={item.cluster} className="border-l-2 border-gray-300 dark:border-gray-600 pl-3">
                  <p className="font-semibold text-xs mb-1">{item.cluster}</p>
                  <p className="text-xs mb-1">
                    <span className="font-semibold">Depots:</span> {Array.isArray(item.depots) ? item.depots.join(", ") : item.depots}
                  </p>
                  <p className="text-xs">
                    <span className="font-semibold">Channels:</span> {Array.isArray(item.channels) ? item.channels.join(", ") : item.channels}
                  </p>
                </div>
              ))}
            </div>
          );
        }

        // Handle sourcing matrix data
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].cluster && parsed[0].depots && !parsed[0].channels) {
          return (
            <div className="space-y-2">
              {parsed.map((item: any, idx: number) => (
                <div key={item.cluster} className="border-l-2 border-gray-300 dark:border-gray-600 pl-3">
                  <p className="font-semibold text-xs mb-1">{item.cluster}</p>
                  <p className="text-xs">
                    <span className="font-semibold">Depots:</span> {Array.isArray(item.depots) ? item.depots.join(", ") : item.depots}
                  </p>
                </div>
              ))}
            </div>
          );
        }

        // For other arrays and objects, show formatted JSON
        return (
          <pre className="overflow-x-auto bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs whitespace-pre-wrap break-words">
            {JSON.stringify(parsed, null, 2)}
          </pre>
        );
      } catch {
        return value;
      }
    }

    return String(value);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 flex-wrap">
            <DialogTitle className="text-lg font-semibold" data-testid="text-detail-title">
              {entry.materialDescription || entry.cbuCode || "Network Entry"}
            </DialogTitle>
            <Badge variant={getStatusVariant(entry.networkStatus)} data-testid="badge-detail-status">
              {entry.networkStatus || "Draft"}
            </Badge>
          </div>
        </DialogHeader>

        <StatusFlow currentStatus={entry.networkStatus} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          </TabsList>

          <TabsContent value="info" className="mt-4">
            <div className="space-y-6 mt-2">
              <Section title="Basic Information">
                <DetailGrid>
                  <DetailItem label="CBU Code" value={entry.cbuCode} testId="detail-cbu-code" />
                  <DetailItem label="Material Description" value={entry.materialDescription} testId="detail-material-desc" />
                  <DetailItem label="Annexure Number" value={entry.annexureNumber} testId="detail-annexure" />
                  <div>
                    <p className="text-xs text-muted-foreground">Type of Network</p>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="text-sm font-medium mt-0.5 cursor-help" data-testid="detail-network-type">
                            {entry.typeOfNetwork || "-"}
                          </p>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{networkChangeTypeName}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <DetailItem label="CBU Created Date" value={formatDate(entry.cbuCreatedDate)} testId="detail-cbu-date" />
                  <DetailItem label="Year (from CBU Date)" value={String(computedYear)} testId="detail-year" />
                  <DetailItem label="Network Change Date" value={formatDate(entry.networkChangeDate)} testId="detail-change-date" />
                  <DetailItem label="Start Date" value={entry.networkStatus === "Draft" ? "-" : formatDate(entry.startDate)} testId="detail-start-date" />
                  <DetailItem label="End Date" value={formatDate(entry.endDate)} testId="detail-end-date" />
                  <DetailItem label="Copy CBU" value={entry.copyCbu} testId="detail-copy-cbu" />
                  <DetailItem label="Assigned Person" value={entry.assignedPerson} testId="detail-assigned-person" />
                </DetailGrid>
              </Section>

              <Separator />

              <Section title="Product Details">
                <DetailGrid>
                  <DetailItem label="Basepack" value={entry.basepack} testId="detail-basepack" />
                  <DetailItem label="Basepack Description" value={entry.basepackDescription} testId="detail-basepack-desc" />
                  <DetailItem label="BG" value={entry.bg} testId="detail-bg" />
                  <DetailItem label="Profit Centre" value={entry.profitCentre} testId="detail-profit-centre" />
                  <DetailItem label="Sales Category" value={entry.salesCategory} testId="detail-sales-cat" />
                  <DetailItem label="Small C" value={entry.smallC} testId="detail-small-c" />
                  <DetailItem label="Brand" value={entry.brand} testId="detail-brand" />
                  <DetailItem label="Format" value={entry.format} testId="detail-format" />
                  <DetailItem label="Predecessor Code" value={entry.predecessorCode} testId="detail-predecessor" />
                  <DetailItem label="Successor Code" value={entry.cbuCode} testId="detail-successor" />
                  <DetailItem label="Header Code" value={entry.headerCode} testId="detail-header-code" />
                  <DetailItem label="CSD Index No." value={entry.csdIndexNo} testId="detail-csd-index" />
                  <DetailItem label="FTR Images Link" value={entry.ftrImagesLink} testId="detail-ftr" />
                </DetailGrid>
              </Section>

              <Separator />

              <Section title="Dimensions & Packaging">
                <DetailGrid>
                  <DetailItem label="Case Config" value={entry.caseConfig} testId="detail-case-config" />
                  <DetailItem label="EAN" value={entry.ean} testId="detail-ean" />
                  <DetailItem label="ITF" value={entry.itf} testId="detail-itf" />
                  <DetailItem label="Net Weight" value={entry.netWeight ? `${entry.netWeight} g` : null} testId="detail-net-weight" />
                  <DetailItem label="Gross Weight" value={entry.grossWeight ? `${entry.grossWeight} g` : null} testId="detail-gross-weight" />
                  <DetailItem label="Length" value={entry.length ? `${entry.length} mm` : null} testId="detail-length" />
                  <DetailItem label="Width" value={entry.width ? `${entry.width} mm` : null} testId="detail-width" />
                  <DetailItem label="Height" value={entry.height ? `${entry.height} mm` : null} testId="detail-height" />
                </DetailGrid>
              </Section>

              <Separator />

              <Section title="Distribution">
                <div className="pt-3">
                  {(() => {
                    const distribution = (entry.distribution as any[]) || [];

                    if (!distribution || distribution.length === 0) {
                      return <p className="text-xs text-muted-foreground">No distribution data selected.</p>;
                    }

                    const { clusterMap, channelCodesSet, channelsByCluster, depotsByCluster } = processDistributionData(distribution, clusters, depots, channels);
                    const mtSubCodes = new Set(mtSubChannels.map(c => c.code));
                    const allChannels = sortChannelCodes(channelCodesSet, mtSubChannels, topChannels);

                    if (clusterMap.size === 0) {
                      return <p className="text-xs text-muted-foreground">No distribution data selected.</p>;
                    }

                    return (
                      <div className="overflow-x-auto max-h-40">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-1 pr-2 text-muted-foreground font-medium">Cluster</th>
                              <th className="text-left py-1 pr-2 text-muted-foreground font-medium">Depot</th>
                              {allChannels.map(c => (
                                <th key={c} className="text-center py-1 px-1 text-muted-foreground font-medium">
                                  {mtSubCodes.has(c) ? (
                                    <div className="flex flex-col items-center">
                                      <div className="bg-[#00b0d7] text-white text-[10px] px-1.5 py-0.5 rounded mb-0.5 font-medium">MT</div>
                                      <div className="text-xs">{c}</div>
                                    </div>
                                  ) : c}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {distribution.map((dist: any) => {
                              const clusterId = dist.cluster_id;
                              const clusterObj = clusterMap.get(clusterId);
                              const depotCodes = depotsByCluster.get(clusterId) || [];
                              const clusterChannels = channelsByCluster.get(clusterId) || new Set();

                              return clusterObj ? (
                                <tr key={dist.cluster_id} className="border-b border-border/50">
                                  <td className="py-1 pr-2 font-medium">
                                    {clusterObj.cluster_name.length > 16
                                      ? clusterObj.cluster_name.substring(0, 14) + "..."
                                      : clusterObj.cluster_name}
                                  </td>
                                  <td className="py-1 pr-2 font-mono text-muted-foreground max-w-[160px] whitespace-normal break-words leading-snug">
                                    {depotCodes.length > 0 ? depotCodes.join(",") : "-"}
                                  </td>
                                  {allChannels.map(c => (
                                    <td key={c} className="text-center py-1 px-1">
                                      {clusterChannels.has(c) ? (
                                        <Check className="h-3 w-3 text-primary mx-auto" />
                                      ) : (
                                        <span className="text-muted-foreground">-</span>
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ) : null;
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              </Section>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Sourcing Matrix</h3>
                  {(() => {
                    const sourcingType = determineSourcingType();
                    if (sourcingType) {
                      return (
                        <Badge
                          variant="secondary"
                          className="text-xs"
                        >
                          {sourcingType}
                        </Badge>
                      );
                    }
                    return null;
                  })()}
                </div>
                <div className="pt-3">
                  {(() => {
                    const sourcingMatrixData = (entry as any)?.sourcingMatrix;

                    // If sourcingMatrix exists and has data, display it
                    if (sourcingMatrixData && Array.isArray(sourcingMatrixData) && sourcingMatrixData.length > 0) {
                      const { clusterMap, depotMap } = buildSourcingMatrixMaps(clusters, depots);

                      return (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b">
                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium">Cluster</th>
                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium">Depot</th>
                              </tr>
                            </thead>
                            <tbody>
                              {sourcingMatrixData.map((item: any) => {
                                const { clusterName, depotCodes } = processSourcingMatrixItem(item, clusterMap, depotMap);

                                return (
                                  <tr key={item.cluster_id} className="border-b border-border/50">
                                    <td className="py-1 pr-2 font-medium">{clusterName.length > 16 ? clusterName.substring(0, 14) + "..." : clusterName}</td>
                                    <td className="py-1 pr-2 font-mono text-muted-foreground max-w-[160px] whitespace-normal break-words leading-snug">
                                      {depotCodes.length > 0 ? depotCodes.join(",") : "-"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      );
                    }

                    return <p className="text-xs text-muted-foreground">No sourcing matrix data selected.</p>;
                  })()}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="audit" className="mt-4">
            {renderAuditContent()}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function Section({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8] mb-3">{title}</h3>
      {children}
    </div>
  );
}

function DetailGrid({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">{children}</div>;
}

function DetailItem({ label, value, testId }: Readonly<{ label: string; value: string | null | undefined; testId: string }>) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium mt-0.5" data-testid={testId}>{value || "-"}</p>
    </div>
  );
}